#!/usr/bin/env python3
# kimicode-package.py -- 出包的前置核对、产物校验与两轮回归集合差
#
# 是什么:把作业手册 5.2 前置条件六项、5.3 产物校验四项与主程序第四步的集合差
#   做成命令。执行者不再逐条手敲,也不必记住每条的通过标准。
#
# 为什么不并入 kimicode-sync.py:那个脚本服务于上游同步,本脚本服务于出包;
#   两者触发的时机、读的文件、失败的后果都不同,混在一起会让同步流程的改动风险
#   波及出包流程。
#
# 用法(在仓库根目录执行):
#   python3 kimicode-package.py preflight [--install]
#   python3 kimicode-package.py verify-artifact
#   python3 kimicode-package.py regression-diff <日志A> <日志B>
#
# preflight 的 --install 会执行 pnpm install --frozen-lockfile;默认不执行,
#   因其会改动 node_modules,须在上一轮全量回归跑完之后再跑。
#
# 退出码:全部通过 0;有不通过 1;参数错误 2。

import json
import os
import re
import subprocess
import sys
import tempfile
import time

REPO = os.path.dirname(os.path.abspath(__file__))
GIT = ["git", "-c", "core.quotepath=false"]
LOCAL_BRANCH = os.environ.get("KIMI_LOCAL_BRANCH", "rz-custom")
BACKUP_MOUNT = os.environ.get("KIMI_BACKUP_MOUNT", "/media/rz/284A-3698")
TUI_CONFIG = os.path.expanduser("~/.kimi-code/tui.toml")
ARTIFACT_DIR = os.path.join(REPO, "apps", "kimi-code", "dist-native", "artifacts")
ARTIFACT_NAME = "kimi-code-linux-x64.zip"
BIN_PATH = os.path.join(REPO, "apps", "kimi-code", "dist-native", "bin", "linux-x64", "kimi")
VERSION_FILE = os.path.join(REPO, "apps", "kimi-code", "package.json")

results = []


def run(args, cwd=REPO):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True)


def record(name, ok, detail):
    results.append((name, ok, detail))
    mark = "通过" if ok else "不通过"
    print("[" + mark + "] " + name + "  " + detail)


def cmd_preflight(args):
    do_install = "--install" in args

    branch = run(GIT + ["branch", "--show-current"]).stdout.strip()
    record("0.1 分支", branch == LOCAL_BRANCH, "当前 " + branch)

    status = run(GIT + ["status", "--short", "--untracked-files=no"]).stdout.strip()
    record("0.1 工作区", status == "", "无未提交改动" if not status else "有改动:\n" + status)

    auto_install = ""
    if os.path.exists(TUI_CONFIG):
        with open(TUI_CONFIG, encoding="utf-8") as f:
            for line in f:
                if "auto_install" in line:
                    auto_install = line.strip()
    record("0.2 更新阻断配置", "false" in auto_install, auto_install or "未找到 auto_install 行")

    env_value = os.environ.get("KIMI_CODE_NO_AUTO_UPDATE", "")
    record("0.2 更新阻断变量", env_value == "1", "KIMI_CODE_NO_AUTO_UPDATE=" + (env_value or "(空)"))

    mounted = run(["mountpoint", "-q", BACKUP_MOUNT]).returncode == 0
    record("0.3 外置盘", mounted, BACKUP_MOUNT + (" 已挂载" if mounted else " 未挂载"))

    version = ""
    if os.path.exists(VERSION_FILE):
        with open(VERSION_FILE, encoding="utf-8") as f:
            data = json.load(f)
            version = str(data.get("version", ""))
    record("0.5 版本行", version.endswith("-custom"), version or "读不到版本行")

    if do_install:
        r = run(["pnpm", "install", "--frozen-lockfile"])
        record("0.6 依赖一致", r.returncode == 0, "pnpm install --frozen-lockfile 退出码 " + str(r.returncode))
    else:
        record("0.6 依赖一致", True, "未执行;加 --install 才跑 pnpm install --frozen-lockfile")

    found = run(["find", "packages", "apps", "-name", "*.d.ts", "-not", "-path", "*/node_modules/*"]).stdout
    found_set = {l for l in found.split("\n") if l.strip()}
    tracked = run(GIT + ["ls-files", "*.d.ts"]).stdout
    tracked_set = {l for l in tracked.split("\n") if l.strip()}
    residual = sorted(found_set - tracked_set)
    record(
        "主程序第一步 .d.ts 残留",
        not residual,
        "found " + str(len(found_set)) + " tracked " + str(len(tracked_set)) + " 差集 " + str(len(residual)),
    )
    for path in residual[:20]:
        print("      残留: " + path)

    report()


def cmd_verify_artifact(args):
    artifact = os.path.join(ARTIFACT_DIR, ARTIFACT_NAME)
    checksum = artifact + ".sha256"
    if not os.path.exists(artifact):
        print("产物不存在: " + artifact)
        sys.exit(2)

    r = run(["sha256sum", "-c", os.path.basename(checksum)], cwd=ARTIFACT_DIR)
    record("其一 sha256 自洽", r.returncode == 0, (r.stdout + r.stderr).strip()[:200])

    with tempfile.TemporaryDirectory(prefix="kimi-pkg-") as tmp:
        r = run(["unzip", "-o", artifact, "-d", tmp])
        unpacked = os.path.join(tmp, "kimi")
        version = run([unpacked, "--version"]).stdout.strip() if os.path.exists(unpacked) else ""
        record("其二 版本鉴别", version.endswith("-custom"), version or "解包后未找到 kimi")

        if os.path.exists(unpacked) and os.path.exists(BIN_PATH):
            a = run(["sha256sum", unpacked]).stdout.split()[0]
            b = run(["sha256sum", BIN_PATH]).stdout.split()[0]
            record("解包二进制与构建产物对照", a == b, a + " / " + b)

    artifact_mtime = os.path.getmtime(artifact)
    files = [l for l in run(GIT + ["ls-files"]).stdout.split("\n") if l.strip()]
    newer = []
    missing = 0
    for path in files:
        try:
            if os.path.getmtime(os.path.join(REPO, path)) > artifact_mtime:
                newer.append(path)
        except OSError:
            missing += 1
    record(
        "其三 时效复验",
        not newer,
        "git ls-files " + str(len(files)) + " 件,晚于产物时间 " + str(len(newer)) + " 件,缺失 " + str(missing) + " 件",
    )
    for path in newer[:20]:
        print("      晚于产物: " + path)

    stamp = time.strftime("%Y-%m-%d %H:%M", time.localtime(artifact_mtime))
    listing = run(["ls", "-l", "--time-style=long-iso", ARTIFACT_DIR]).stdout
    batch = []
    others = []
    for line in listing.split("\n"):
        parts = line.split()
        if len(parts) < 8 or not parts[-1].endswith((".zip", ".sha256", ".tar.gz", ".zst", ".json")):
            continue
        name = parts[-1]
        mtime = parts[-3] + " " + parts[-2]
        if mtime.startswith(stamp[:10]) and mtime >= stamp:
            batch.append(name)
        else:
            others.append(name + " (" + mtime + ")")
    record(
        "其四 交付物与副产物分辨",
        ARTIFACT_NAME in batch,
        "同批 " + str(len(batch)) + " 件:" + ", ".join(batch),
    )
    for name in others:
        print("      副产物: " + name)

    report()


def parse_fails(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        rows = f.read().split("\n")
    entries = []
    current = None
    for line in rows:
        if line.startswith(" FAIL "):
            if current is not None:
                entries.append(current)
            current = {"head": line.strip(), "block": []}
            continue
        if current is not None:
            if line.startswith("⎯⎯⎯⎯") or line.startswith(" Test Files") or line.startswith("Tests "):
                entries.append(current)
                current = None
                continue
            if len(current["block"]) < 60:
                current["block"].append(line)
    if current is not None:
        entries.append(current)
    unique = {}
    for e in entries:
        key = e["head"].split(">")[-1].strip() if ">" in e["head"] else e["head"]
        if key not in unique:
            unique[key] = e
    return entries, unique


def cmd_regression_diff(args):
    if len(args) < 2:
        print("用法: python3 kimicode-package.py regression-diff <日志A> <日志B>")
        sys.exit(2)
    path_a, path_b = args[0], args[1]
    for path in (path_a, path_b):
        if not os.path.exists(path):
            print("日志不存在: " + path)
            sys.exit(2)
    rows_a, unique_a = parse_fails(path_a)
    rows_b, unique_b = parse_fails(path_b)
    set_a = set(unique_a)
    set_b = set(unique_b)
    print("A = " + path_a + "  FAIL 行 " + str(len(rows_a)) + ",唯一用例 " + str(len(set_a)))
    print("B = " + path_b + "  FAIL 行 " + str(len(rows_b)) + ",唯一用例 " + str(len(set_b)))
    only_a = sorted(set_a - set_b)
    only_b = sorted(set_b - set_a)
    print("")
    print("只在 A " + str(len(only_a)) + " 条:")
    for key in only_a:
        print("  " + unique_a[key]["head"][:170])
    print("")
    print("只在 B " + str(len(only_b)) + " 条:")
    for key in only_b:
        print("  " + unique_b[key]["head"][:170])
    print("")
    print("共有 " + str(len(set_a & set_b)) + " 条。")
    record("集合差", not only_b, "只在本轮出现之失败 " + str(len(only_b)) + " 条")
    report()


def report():
    failed = [name for name, ok, _ in results if not ok]
    print("")
    print("核对项 " + str(len(results)) + " 项;不通过 " + str(len(failed)) + " 项。")
    for name in failed:
        print("  不通过: " + name)
    sys.exit(1 if failed else 0)


def main():
    if len(sys.argv) < 2:
        print(__doc__ or "")
        sys.exit(2)
    cmd = sys.argv[1]
    args = sys.argv[2:]
    if cmd == "preflight":
        cmd_preflight(args)
    elif cmd == "verify-artifact":
        cmd_verify_artifact(args)
    elif cmd == "regression-diff":
        cmd_regression_diff(args)
    else:
        print("不认识的命令: " + cmd)
        print(__doc__ or "")
        sys.exit(2)


main()
