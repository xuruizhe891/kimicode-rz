#!/usr/bin/env python3
# kimicode-sync.py -- kimi-code 定制线上游同步脚本
#
# 是什么:把官方 main 的新提交并入定制分支,输出两笔提交(上游树提交 + ECR 层重打),
#   并把需要人工判断的部分留成文件交给人读。机械部分全部在这里做,执行者不再手敲 git 命令。
#
# 为什么这样设计(每条都是实测结论,详见 tmp/ai-sessions/20261112-02-新同步手法十六组实测记录.md):
#   1 两条提交先在对象库里造好,最后一次 update-ref 才让分支移动。分支任何时刻都不指向"没有定制"的树,
#     中断后只需 reset --hard 到同步前 HEAD 即可退回,不存在半成品。
#   2 不用 git merge,不用 read-tree -u。工作区在同步过程中始终是本线版本,可以构建、可以测试。
#   3 口径统一 --no-renames:每条路径只有一个状态字母 A/M/D,逐件处置是单值判断。
#     默认的重命名检测会把一件改动拆成"旧路径 + 新路径"两行,处置时要在两个路径之间判断,徒增错面。
#   4 所有 git 输出加 -c core.quotepath=false:不加时中文路径被转义成 "docs/kimi-code\346\250\241..."
#     形态,拿这个字符串去写索引会失败(实测踩过)。
#   5 全程不用 git add -A:它会把上游已删除但仍在磁盘上的文件静默重新纳入索引,把"上游删除"
#     变成"本线保留"而没有报错。索引的写入一律走 update-index --cacheinfo 的逐件形态。
#   6 commit-tree 不触发任何钩子(pre-commit / commit-msg / post-commit 都不跑)。所以本脚本不做
#     代码检查,检查在脚本之外的独立步骤做(维护手册第 3 章)。
#
# 用法(在仓库根目录执行):
#   python3 kimicode-sync.py plan              只算清单,不改任何东西
#   python3 kimicode-sync.py preview           只读预演三路合成:apply 之前先知道有几件会冲突
#   python3 kimicode-sync.py custom-diff [路径...]  逐件打印交集件的本线定制 diff,判形态用
#   python3 kimicode-sync.py apply             执行全部机械步骤
#   python3 kimicode-sync.py status            看当前进度
#   python3 kimicode-sync.py take-upstream 路径...  把某件换成上游新版(处置冲突件用)
#   python3 kimicode-sync.py finish            人工处置完后写树、造提交、让分支移动、刷新工作区
#   python3 kimicode-sync.py synthesis-check   对自动合成的测试件跑一遍,发现语义错位
#   python3 kimicode-sync.py verify           核对判据
#   python3 kimicode-sync.py abort            退回同步前状态
#
# 产物:tmp/kimi-sync/当前/ 下的清单文件、状态文件、冲突件、移走的上游删除件。
#   tmp/ 被 .gitignore 覆盖,不进版本库。

import json
import os
import shutil
import subprocess
import sys

GIT = ["git", "-c", "core.quotepath=false"]

# 上游引用与本地分支可配置:换上游名或换分支时改这两个常量,或设同名环境变量。
# 真实仓库:上游 origin/main,本地 rz-custom。
UPSTREAM_REF = os.environ.get("KIMI_UPSTREAM_REF", "origin/main")
LOCAL_BRANCH = os.environ.get("KIMI_LOCAL_BRANCH", "rz-custom")


def repo_root():
    here = os.path.dirname(os.path.abspath(__file__))
    return here


REPO = repo_root()
STATE_DIR = os.path.join(REPO, "tmp", "kimi-sync", "当前")
STATE_FILE = os.path.join(STATE_DIR, "状态.json")
CONFLICT_DIR = os.path.join(STATE_DIR, "冲突件")
MOVED_DIR = os.path.join(STATE_DIR, "移走的上游删除件")
PREVIEW_DIR = os.path.join(STATE_DIR, "预演")


def git(*args, check=False):
    r = subprocess.run(GIT + list(args), cwd=REPO, capture_output=True, text=True)
    if check and r.returncode != 0:
        print("命令失败:" + " ".join(["git"] + list(args)))
        print((r.stdout or "").strip())
        print((r.stderr or "").strip())
        sys.exit(2)
    return r


def rev(ref):
    return git("rev-parse", ref, check=True).stdout.strip()


def lines(text):
    return [l for l in (text or "").splitlines() if l.strip()]


def name_status(base, head):
    """--no-renames 口径下的"路径到状态字母"映射。"""
    out = git("diff", "--no-renames", "--name-status", base, head, check=True).stdout
    m = {}
    for line in lines(out):
        parts = line.split("\t")
        m[parts[-1]] = parts[0]
    return m


def load_state():
    if not os.path.exists(STATE_FILE):
        return None
    with open(STATE_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_state(st):
    os.makedirs(STATE_DIR, exist_ok=True)
    with open(STATE_FILE, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=2)


def write_list(name, items):
    os.makedirs(STATE_DIR, exist_ok=True)
    with open(os.path.join(STATE_DIR, name), "w", encoding="utf-8") as f:
        for it in items:
            f.write(it + "\n")


def read_list(name):
    path = os.path.join(STATE_DIR, name)
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return [l.rstrip("\n") for l in f if l.strip()]


def say(*args):
    print(*args)


def title(n, text):
    say("")
    say("[" + str(n) + "] " + text)


def require_clean_worktree():
    st = git("status", "--porcelain", "--untracked-files=no").stdout
    if st.strip():
        say("已跟踪文件有未提交改动,先处理下列文件再重跑:")
        say(st)
        sys.exit(1)
    extra = lines(git("status", "--porcelain", "--untracked-files=all").stdout)
    if extra:
        say("提示: 有 " + str(len(extra)) + " 个未跟踪文件,不影响同步(构建残留的 .d.ts 与 tmp/ 下的过程文件都属这一类):")
        for l in extra[:20]:
            say("      " + l)
        if len(extra) > 20:
            say("      ...(共 " + str(len(extra)) + " 行)")



def classify(head, upstream, base):
    local = name_status(base, head)
    up = name_status(base, upstream)
    ls = set(local)
    inter = sorted(ls & set(up))
    return {
        "local": local,
        "up": up,
        "inter_m": [p for p in inter if up[p] == "M"],
        "inter_a": [p for p in inter if up[p] == "A"],
        "inter_d": [p for p in inter if up[p] == "D"],
        "untouched": sorted(ls - set(up)),
        "up_a": sorted(p for p, s in up.items() if s == "A"),
        "up_d": sorted(p for p, s in up.items() if s == "D"),
        "up_m_untouched": sorted(p for p, s in up.items() if s == "M" and p not in ls),
    }


def print_summary(D, upstream, base):
    head = rev("HEAD")
    short = lines(git("diff", "--no-renames", "--shortstat", base, upstream).stdout)
    commits = git("rev-list", "--count", head + ".." + upstream).stdout.strip()
    say("  上游端点(上一轮合入的位置) = " + base)
    say("  上游新版 = " + upstream)
    say("  待合入上游提交 = " + commits + " 笔")
    say("  上游本轮改动: " + (short[0] if short else "(无)"))
    say("  定制面 " + str(len(D["local"])) + " 件;上游改动面 " + str(len(D["up"])) + " 件")
    say("  交集: 正文改动(M) " + str(len(D["inter_m"])) + " 件, 上游新增(A) " + str(len(D["inter_a"])) + " 件, 上游删除(D) " + str(len(D["inter_d"])) + " 件")
    say("  上游没碰过的定制件 " + str(len(D["untouched"])) + " 件")
    say("  上游单方面改动: 新增 " + str(len(D["up_a"])) + " 件, 删除 " + str(len(D["up_d"])) + " 件, 修改 " + str(len(D["up_m_untouched"])) + " 件")


def cmd_plan():
    require_clean_worktree()
    head = rev("HEAD")
    git("fetch", "origin", check=True)
    upstream = rev(UPSTREAM_REF)
    base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()

    if git("rev-list", "--count", head + ".." + upstream).stdout.strip() == "0":
        say("上游没有新提交,本次同步不需要做任何事。")
        return

    D = classify(head, upstream, base)
    print_summary(D, upstream, base)

    write_list("清单-上游新增A.txt", D["up_a"])
    write_list("清单-上游删除D.txt", D["up_d"])
    write_list("清单-上游修改M非定制面.txt", D["up_m_untouched"])
    write_list("清单-交集M.txt", D["inter_m"])
    write_list("清单-交集A.txt", D["inter_a"])
    write_list("清单-交集D.txt", D["inter_d"])
    write_list("清单-定制件未碰.txt", D["untouched"])
    for name in ("清单-上游新增A.txt", "清单-上游删除D.txt", "清单-上游修改M非定制面.txt", "清单-交集M.txt", "清单-交集A.txt", "清单-交集D.txt", "清单-定制件未碰.txt"):
        say("  已写入 " + os.path.join(STATE_DIR, name))

    # 逐件溯源:交集 M 每件由哪些上游提交改过
    say("")
    say("交集 M 逐件溯源(判断该件属于哪一类处置):")
    for p in D["inter_m"]:
        log = git("log", "--no-merges", "-n", "20", "--format=%h %s", base + ".." + upstream, "--", p).stdout
        rows = lines(log)
        say("  " + p)
        for r in rows:
            say("      上游 " + r)

    say("")
    say("下一步: python3 kimicode-sync.py apply")


def cmd_apply():
    require_clean_worktree()
    head = rev("HEAD")
    upstream = rev(UPSTREAM_REF)
    base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()
    if head == base and upstream == base:
        say("上游没有新提交。")
        return
    D = classify(head, upstream, base)
    print_summary(D, upstream, base)
    for name, items in (
        ("清单-上游新增A.txt", D["up_a"]),
        ("清单-上游删除D.txt", D["up_d"]),
        ("清单-上游修改M非定制面.txt", D["up_m_untouched"]),
        ("清单-交集M.txt", D["inter_m"]),
        ("清单-交集A.txt", D["inter_a"]),
        ("清单-交集D.txt", D["inter_d"]),
        ("清单-定制件未碰.txt", D["untouched"]),
    ):
        write_list(name, items)

    title(1, "造上游树提交(不碰工作区,不碰索引)")
    up_tree = rev(UPSTREAM_REF + "^{tree}")
    msg = "Merge " + UPSTREAM_REF + " into " + LOCAL_BRANCH + "(取上游树)\n\n上游端点=" + upstream + "\n"
    c_up = git("commit-tree", up_tree, "-p", head, "-p", upstream, "-m", msg, check=True).stdout.strip()
    say("  上游树 = " + up_tree)
    say("  上游树提交 = " + c_up)
    say("  分支此刻仍指向 " + head + "(本线定制完整在树上)")

    st = {
        "阶段": "applied",
        "同步前HEAD": head,
        "上游端点": upstream,
        "上游新版": upstream,
        "上游树": up_tree,
        "上游树提交": c_up,
        "交集M": D["inter_m"],
        "交集D": D["inter_d"],
        "上游删除": D["up_d"],
        "定制件未碰": D["untouched"],
    }
    save_state(st)

    title(2, "索引切到上游树(只改索引,工作区不动)")
    r = git("read-tree", up_tree)
    say("  退出码 = " + str(r.returncode))
    if r.returncode != 0:
        say((r.stderr or "").strip())
        sys.exit(2)
    say("  工作区仍是本线版本(可构建、可测试)")

    title(3, "上游删除的文件:移出磁盘(先备份)")
    moved = 0
    for p in D["up_d"]:
        src = os.path.join(REPO, p)
        if os.path.lexists(src):
            dst = os.path.join(MOVED_DIR, p)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.move(src, dst)
            moved += 1
    say("  移走 " + str(moved) + " 件(清单共 " + str(len(D["up_d"])) + " 件)")
    say("  备份位置 " + MOVED_DIR)

    title(4, "上游新增的文件:写到磁盘")
    n = checkout_index_batch(D["up_a"], "上游新增")
    say("  写出 " + str(n) + " 件")

    title(5, "上游修改且本线没碰的文件:换成上游新版")
    n = checkout_index_batch(D["up_m_untouched"], "上游修改")
    say("  覆盖 " + str(n) + " 件")

    title(6, "交集 M:三路合成")
    os.makedirs(CONFLICT_DIR, exist_ok=True)
    os.makedirs(os.path.join(STATE_DIR, "合成过程"), exist_ok=True)
    clean = []
    conflicted = []
    for p in D["inter_m"]:
        safe = p.replace("/", "_")
        d = os.path.join(STATE_DIR, "合成过程")
        fb = os.path.join(d, safe + ".上游旧版")
        fc = os.path.join(d, safe + ".上游新版")
        fo = os.path.join(d, safe + ".本线旧版")
        fr = os.path.join(d, safe + ".合成结果")
        _dump(base, p, fb)
        _dump(UPSTREAM_REF, p, fc)
        _dump(head, p, fo)
        shutil.copyfile(fc, fr)
        git("merge-file", fr, fb, fo)
        body = open(fr, encoding="utf-8", errors="replace").read()
        if "<<<<<<<" in body:
            conflicted.append(p)
            # 把带冲突标记的合成结果写进工作区:人打开文件就能看到冲突在哪一段。
            # 不写工作区的话,工作区仍是同步前的本线旧版(没有冲突标记),status 会误报"可提交"。
            shutil.copyfile(fr, os.path.join(REPO, p))
            shutil.copyfile(fr, os.path.join(CONFLICT_DIR, safe + ".带冲突标记"))
            shutil.copyfile(fc, os.path.join(CONFLICT_DIR, safe + ".上游新版"))
            shutil.copyfile(fo, os.path.join(CONFLICT_DIR, safe + ".本线旧版"))
        else:
            clean.append(p)
            shutil.copyfile(fr, os.path.join(REPO, p))
            _index_worktree_file(p)
    say("  无冲突自动合成 " + str(len(clean)) + " 件:")
    for p in clean:
        say("      " + p)
    say("  有冲突需人工 " + str(len(conflicted)) + " 件:")
    for p in conflicted:
        say("      " + p)
    write_list("清单-待人工处置.txt", conflicted)

    title(7, "上游没碰过的定制件:写回索引(不碰工作区)")
    ok = 0
    skipped = []
    for p in D["untouched"]:
        info = git("ls-tree", "-r", head, "--", p, check=True).stdout.strip()
        if not info:
            skipped.append(p)
            continue
        parts = info.split("\t")[0].split()
        mode, blob = parts[0], parts[2]
        r = git("update-index", "--add", "--cacheinfo", mode + "," + blob + "," + p)
        if r.returncode != 0:
            say("  写入失败 " + p + ":" + (r.stderr or "").strip())
            sys.exit(2)
        ok += 1
    say("  写回 " + str(ok) + " 件")
    if skipped:
        say("  同步前 HEAD 里已不存在,跳过 " + str(len(skipped)) + " 件")
        for p in skipped:
            say("      " + p)

    title(8, "机械步骤完毕")
    say("  待人工处置的件在 " + CONFLICT_DIR)
    say("  每件有两个文件:<名字>.带冲突标记 与 <名字>.上游新版")
    say("")
    say("  下一步(按件判断,规则见维护手册第 3 章):")
    say("    测试文件(名字含 .test. 或 /test/) → python3 kimicode-sync.py take-upstream <路径>")
    say("    源码文件 → 读冲突标记,以上游新版为底把本线那处改动补回去")
    say("  处置完后 python3 kimicode-sync.py finish")


def _dump(ref, path, dst):
    text = git("show", ref + ":" + path, check=True).stdout
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, "w", encoding="utf-8") as f:
        f.write(text)


def _index_worktree_file(path):
    full = os.path.join(REPO, path)
    blob = git("hash-object", "-w", full, check=True).stdout.strip()
    info = git("ls-tree", UPSTREAM_REF, "--", path).stdout.strip()
    mode = info.split()[0] if info else "100644"
    r = git("update-index", "--add", "--cacheinfo", mode + "," + blob + "," + path)
    if r.returncode != 0:
        say("  写入索引失败 " + path + ":" + (r.stderr or "").strip())
        sys.exit(2)


def checkout_index_batch(paths, label):
    if not paths:
        return 0
    batch = 200
    for i in range(0, len(paths), batch):
        chunk = paths[i:i + batch]
        r = git("checkout-index", "-f", "--", *chunk)
        if r.returncode != 0:
            say("  写出失败(" + label + ",第 " + str(i) + " 批):")
            say((r.stderr or "").strip())
            sys.exit(2)
    return len(paths)


def cmd_status():
    st = load_state()
    if st is None:
        say("没有进行中的同步。")
        head = rev("HEAD")
        base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()
        upstream = rev(UPSTREAM_REF)
        say("  当前 HEAD = " + head)
        say("  上游端点 = " + base)
        say("  上游新版 = " + upstream)
        n = git("rev-list", "--count", head + ".." + upstream).stdout.strip()
        say("  上游待合入提交 = " + n + " 笔")
        return
    say("阶段 = " + st["阶段"])
    say("同步前 HEAD = " + st["同步前HEAD"])
    say("上游端点 = " + st["上游端点"])
    say("上游树提交 = " + st["上游树提交"])
    say("当前 HEAD = " + rev("HEAD"))
    todo_now = read_list("清单-待人工处置.txt")
    say("待人工处置件 = " + str(len(todo_now)))
    rest = read_list("清单-待人工处置.txt")
    for p in rest:
        full = os.path.join(REPO, p)
        if not os.path.exists(full):
            say("  " + p + "  (文件不存在)")
            continue
        body = open(full, encoding="utf-8", errors="replace").read()
        say("  " + p + ("  (仍有冲突标记)" if "<<<<<<<" in body else "  (无冲突标记,可提交)"))


def cmd_take_upstream(paths):
    st = load_state()
    if st is None:
        say("没有进行中的同步。")
        return
    for p in paths:
        full = os.path.join(REPO, p)
        text = git("show", UPSTREAM_REF + ":" + p, check=True).stdout
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(text)
        say("已换成上游新版: " + p)


def cmd_finish():
    st = load_state()
    if st is None:
        say("没有进行中的同步。")
        return
    if st["阶段"] == "finished":
        say("本轮已经提交过了,不需要再提交。跑 verify 核对。")
        return

    title(9, "核对人工处置结果")
    todo = read_list("清单-待人工处置.txt")
    bad = []
    for p in todo:
        full = os.path.join(REPO, p)
        if not os.path.exists(full):
            bad.append(p + "(文件不存在)")
            continue
        body = open(full, encoding="utf-8", errors="replace").read()
        if "<<<<<<<" in body or ">>>>>>>" in body:
            bad.append(p + "(仍有冲突标记)")
            continue
        _index_worktree_file(p)
    if bad:
        say("  下列件未处置完,停止:")
        for p in bad:
            say("      " + p)
        sys.exit(1)
    say("  " + str(len(todo)) + " 件处置完,已写入索引")

    title(10, "把同步清单覆盖的路径写进索引(合并期新定制留在工作区)")
    sync_names = (
        "清单-交集M.txt",
        "清单-交集A.txt",
        "清单-交集D.txt",
        "清单-上游新增A.txt",
        "清单-上游修改M非定制面.txt",
    )
    sync_paths = []
    for name in sync_names:
        sync_paths.extend(read_list(name))
    sync_paths = list(dict.fromkeys(sync_paths))
    present = [p for p in sync_paths if os.path.lexists(os.path.join(REPO, p))]
    ADD_BATCH = 200
    for i in range(0, len(present), ADD_BATCH):
        git("add", "-u", "--", *present[i:i + ADD_BATCH])
    say("  已按同步清单写入 " + str(len(present)) + " 件(清单覆盖 " + str(len(sync_paths)) + " 件)")
    left = [l for l in lines(git("status", "--porcelain").stdout) if not l.startswith("??")]
    say("  留在工作区的已跟踪改动 " + str(len(left)) + " 件(合并期新定制,finish 后单独提交)")
    for l in left:
        say("      " + l)
    if any("D" in l[:2] for l in left):
        say("  留在工作区的改动含删除,与下一步完整性核对冲突;先提交该删除或还原它,再跑 finish。")
        sys.exit(1)

    title(11, "完整性核对:索引里有、工作区没有的路径必须为零")
    missing = lines(git("diff", "--no-renames", "--name-only", "--diff-filter=D").stdout)
    if missing:
        say("  有 " + str(len(missing)) + " 件索引里有、工作区没有,说明漏了写出:")
        for p in missing:
            say("      " + p)
        sys.exit(1)
    say("  零缺失")

    title(12, "写树、造 ECR 层提交、让分支移动")
    t_ecr = git("write-tree", check=True).stdout.strip()
    say("  ECR 树 = " + t_ecr)
    inter_n = len(read_list("清单-交集M.txt")) + len(read_list("清单-交集A.txt")) + len(read_list("清单-交集D.txt"))
    msg = "feat: ECR 层重打(交集 " + str(inter_n) + " 件,冲突 " + str(len(todo)) + " 件)\n"
    c_ecr = git("commit-tree", t_ecr, "-p", st["上游树提交"], "-m", msg, check=True).stdout.strip()
    say("  ECR 提交 = " + c_ecr)
    r = git("update-ref", "refs/heads/" + LOCAL_BRANCH, c_ecr, st["同步前HEAD"])
    say("  update-ref 退出码 = " + str(r.returncode))
    if r.returncode != 0:
        say((r.stderr or "").strip())
        sys.exit(2)

    title(13, "刷新工作区到新 HEAD")
    git("checkout-index", "-a", "-f", check=True)
    leftover = lines(git("status", "--porcelain").stdout)
    say("  刷新后 status 行数 = " + str(len(leftover)))
    for l in leftover:
        say("      " + l)

    st["阶段"] = "finished"
    st["ECR树"] = t_ecr
    st["ECR提交"] = c_ecr
    save_state(st)
    say("")
    say("  下一步: python3 kimicode-sync.py verify")


def cmd_verify():
    head = rev("HEAD")
    upstream = rev(UPSTREAM_REF)
    base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()
    say("HEAD = " + head)
    say("上游新版 = " + upstream)
    say("上游端点 = " + base)

    say("")
    say("一、上游端点唯一性(先查这一条,多行时后面判据全部失效)")
    r = subprocess.run(["git", "merge-base", "--all", "HEAD", UPSTREAM_REF], cwd=REPO, capture_output=True, text=True)
    mb_all = lines(r.stdout)
    say("  merge-base --all 输出 " + str(len(mb_all)) + " 行 " + ("(对,唯一最佳共同祖先)" if len(mb_all) == 1 else "(不对,有多个最佳共同祖先,停下报告)"))
    for l in mb_all:
        say("      " + l)

    say("")
    say("二、HEAD 是否 ECR 层提交(单父)")
    parents = lines(git("rev-list", "--no-walk", "--parents", head).stdout)
    nparents = len(parents[0].split()) - 1 if parents else 0
    say("  父个数 = " + str(nparents) + " " + ("(对)" if nparents == 1 else "(不对,HEAD 应是 ECR 层提交)"))

    say("")
    say("三、上游树提交的树是否等于上游树")
    tree_commit = lines(git("rev-list", "--min-parents=2", "-n", "1", head).stdout)
    if not tree_commit:
        say("  历史里没有合并提交,无法核对")
        return
    tc = tree_commit[0].split()[0]
    say("  最近一笔合并提交 = " + tc)
    say("  它的树 = " + rev(tc + "^{tree}"))
    say("  上游新版树 = " + rev(upstream + "^{tree}"))
    same = rev(tc + "^{tree}") == rev(upstream + "^{tree}")
    say("  两者相同: " + ("是" if same else "否"))
    say("  它的第一父(同步前的本线末尾) = " + rev(tc + "^1"))
    say("  它的第二父(合入的上游端点) = " + rev(tc + "^2"))

    say("")
    say("四、上游端点是否等于 merge-base")
    say("  " + ("是" if rev(tc + "^2") == base else "否"))

    say("")
    say("五、工作区是否干净")
    st = lines(git("status", "--porcelain").stdout)
    say("  status 行数 = " + str(len(st)))
    for l in st:
        say("      " + l)

    say("")
    say("六、定制面清单")
    out = lines(git("diff", "--no-renames", "--name-status", tc, head).stdout)
    say("  件数 = " + str(len(out)))
    for l in out:
        say("      " + l)

    say("")
    say("七、本线提交数")
    say("  " + UPSTREAM_REF + "..HEAD = " + git("rev-list", "--count", UPSTREAM_REF + "..HEAD").stdout.strip())

    say("")
    say("八、内容级判据(四条,须人工判读输出)")
    for label, args in (
        ("压缩指令特征句(应 >= 1 处)", ("-c", "本次对话即将被压缩", "packages/agent-core-v2/src/agent/fullCompaction/compaction-instruction.md")),
        ("压缩摘要前缀特征句(应 >= 1 处)", ("-c", "本次对话已被压缩以腾出上下文", "packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md")),
        ("权限规则装载路径(应为 5 行:定义 1、调用 2、import 2)", ("-rn", "readUserPermissionRules", "--include=*.ts", "packages/agent-core-v2/src")),
        ("addRules 直调(应为零命中,点号已转义)", ("-rn", r"\.addRules(", "--include=*.ts", "packages/agent-core-v2/src")),
    ):
        r = subprocess.run(["grep"] + list(args), cwd=REPO, capture_output=True, text=True)
        rows = lines(r.stdout)
        say("  " + label + ": 命中 " + str(len(rows)) + " 行（grep 退出码 " + str(r.returncode) + "）")
        for l in rows[:12]:
            say("       " + l)
        if len(rows) > 12:
            say("       ...（共 " + str(len(rows)) + " 行）")


def cmd_abort():
    st = load_state()
    if st is None:
        say("没有进行中的同步。")
        return
    target = st["同步前HEAD"]
    say("把分支与工作区退回 " + target)
    git("reset", "--hard", target, check=True)
    restored = 0
    for p in st.get("上游删除", []):
        src = os.path.join(MOVED_DIR, p)
        dst = os.path.join(REPO, p)
        if os.path.lexists(src):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.move(src, dst)
            restored += 1
    say("  把 " + str(restored) + " 件移走的上游删除件放回原位")
    st["阶段"] = "aborted"
    save_state(st)
    say("  当前 HEAD = " + rev("HEAD"))
    say("  status 行数 = " + str(len(lines(git("status", "--porcelain").stdout))))


def cmd_preview():
    """只读预演:对交集 M 逐件做三路合成,结果全部写进 PREVIEW_DIR,不碰工作区与索引。

    用途:apply 之前先知道有几件会自动合成、几件会冲突。冲突件的冲突段数量一并打印。
    """
    head = rev("HEAD")
    upstream = rev(UPSTREAM_REF)
    base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()
    D = classify(head, upstream, base)
    inter = D["inter_m"]
    say("  上游端点 = " + base)
    say("  上游新版 = " + upstream)
    say("  交集 M = " + str(len(inter)) + " 件")
    say("")
    if not inter:
        say("  交集为空,apply 不会有冲突件。")
        return
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    clean = []
    conflicted = []
    for p in inter:
        safe = p.replace("/", "_")
        fb = os.path.join(PREVIEW_DIR, safe + ".上游旧版")
        fc = os.path.join(PREVIEW_DIR, safe + ".上游新版")
        fo = os.path.join(PREVIEW_DIR, safe + ".本线旧版")
        fr = os.path.join(PREVIEW_DIR, safe + ".合成结果")
        _dump(base, p, fb)
        _dump(UPSTREAM_REF, p, fc)
        _dump(head, p, fo)
        shutil.copyfile(fc, fr)
        git("merge-file", fr, fb, fo)
        body = open(fr, encoding="utf-8", errors="replace").read()
        marks = body.count("<<<<<<<")
        if marks:
            conflicted.append(p)
            say("  [冲突 " + str(marks) + " 段] " + p)
            for line in body.splitlines():
                if line.startswith("<<<<<<<"):
                    say("      " + line[:110])
        else:
            clean.append(p)
            say("  [自动合成] " + p)
    say("")
    say("  无冲突 " + str(len(clean)) + " 件,有冲突 " + str(len(conflicted)) + " 件")
    say("  预演产物 " + PREVIEW_DIR)
    test_files = [p for p in clean if ".test." in p or "/test/" in p]
    if test_files:
        say("")
        say("  自动合成的测试件(apply 后须跑 synthesis-check 验语义):")
        for p in test_files:
            say("      " + p)
    if conflicted:
        say("")
        say("  有冲突件时:文档类按维护手册 4.1 第三种形态处置(保留本线结构,只按新机制改写被改的那一节);")
        say("  源码类以上游新版为底把本线那处改动补回去;测试类且本线无实质定制时可用 take-upstream。")


def cmd_custom_diff(paths):
    """逐件打印交集件的本线定制 diff(merge-base..HEAD),用于判断定制形态。"""
    base = git("merge-base", "HEAD", UPSTREAM_REF, check=True).stdout.strip()
    head = rev("HEAD")
    upstream = rev(UPSTREAM_REF)
    if not paths:
        D = classify(head, upstream, base)
        paths = D["inter_m"]
        say("  未指定路径,打印全部交集 M 件(" + str(len(paths)) + " 件)")
    say("")
    for p in paths:
        diff = git("diff", "--no-color", base, head, "--", p).stdout
        rows = [r for r in diff.splitlines() if r.startswith(("+", "-")) and not r.startswith(("+++", "---"))]
        added = sum(1 for r in rows if r.startswith("+"))
        removed = sum(1 for r in rows if r.startswith("-"))
        say("=== " + p + "  (+" + str(added) + " / -" + str(removed) + ") ===")
        if not rows:
            say("  (本线无改动,可直接 take-upstream)")
        for row in rows[:40]:
            say("  " + row[:170])
        if len(rows) > 40:
            say("  ...(共 " + str(len(rows)) + " 行改动,用 git diff 看全文)")
        say("")


def cmd_synthesis_check():
    """对自动合成的测试件跑一遍 vitest,发现「文本不冲突但语义已错位」的件。

    判据:git merge-file 只判文本是否重叠,不判语义是否仍成立。
    做法:从清单-交集M.txt 减去清单-待人工处置.txt,取测试文件,一次性跑。
    """
    if not os.path.exists(os.path.join(STATE_DIR, "清单-交集M.txt")):
        say("没有本轮同步的清单。先跑 plan 或 apply。")
        return
    inter = read_list("清单-交集M.txt")
    manual = set(read_list("清单-待人工处置.txt"))
    auto = [p for p in inter if p not in manual]
    targets = [p for p in auto if (".test." in p or "/test/" in p) and p.endswith((".ts", ".tsx", ".mts"))]
    say("  交集 M " + str(len(inter)) + " 件;待人工 " + str(len(manual)) + " 件;自动合成 " + str(len(auto)) + " 件")
    say("  其中测试件 " + str(len(targets)) + " 件:")
    for p in targets:
        say("      " + p)
    if not targets:
        say("  没有需要校验的测试件。")
        return
    say("")
    say("  跑 vitest(只跑这几件,不全量):")
    env = dict(os.environ)
    env.pop("KIMI_CODE_NO_AUTO_UPDATE", None)
    r = subprocess.run(
        ["pnpm", "exec", "vitest", "run", "--reporter=agent", "--maxWorkers=4"] + targets,
        cwd=REPO, capture_output=True, text=True, env=env,
    )
    out = r.stdout + r.stderr
    fails = [l for l in out.splitlines() if l.startswith(" FAIL ")]
    summary = [l for l in out.splitlines() if "Test Files" in l or "Tests " in l]
    say("  退出码 = " + str(r.returncode))
    for l in summary:
        say("  " + l.strip())
    if fails:
        say("")
        say("  失败用例 " + str(len(fails)) + " 条(自动合成后语义错位,须人工改断言):")
        for l in fails:
            say("      " + l.strip()[:160])
    else:
        say("  零失败:自动合成的测试件语义仍成立。")



def main():
    if len(sys.argv) < 2:
        print(__doc__ if __doc__ else "")
        print("用法: python3 kimicode-sync.py <plan|preview|custom-diff|apply|status|take-upstream|finish|synthesis-check|verify|abort>")
        return
    cmd = sys.argv[1]
    if cmd == "plan":
        cmd_plan()
    elif cmd == "preview":
        cmd_preview()
    elif cmd == "custom-diff":
        cmd_custom_diff(sys.argv[2:])
    elif cmd == "apply":
        cmd_apply()
    elif cmd == "status":
        cmd_status()
    elif cmd == "take-upstream":
        cmd_take_upstream(sys.argv[2:])
    elif cmd == "finish":
        cmd_finish()
    elif cmd == "synthesis-check":
        cmd_synthesis_check()
    elif cmd == "verify":
        cmd_verify()
    elif cmd == "abort":
        cmd_abort()
    else:
        print("不认识的命令: " + cmd)
        print("用法: python3 kimicode-sync.py <plan|preview|custom-diff|apply|status|take-upstream|finish|synthesis-check|verify|abort>")


main()
