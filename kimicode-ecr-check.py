#!/usr/bin/env python3
# kimicode-ecr-check.py -- 定制存在核查
#
# 是什么:按台账里「定制存在判据」那节的表格逐条核对"这条定制现在还在不在"。
#
# 为什么需要它(第一性原理):
#   台账记的是历史,状态字段写 done 表示"当年做成了"。上游删除承载文件、或本线自己
#   把定制交回上游之后,树上已经没有这条改动,状态字段却还写着 done,后来的人会
#   以为它还在。判据表是唯一能让"还在不在"由命令回答、而不是靠人读期后注记猜的手段。
#
# 判据数据源只有一个:台账的「定制存在判据」节。本脚本不内嵌任何判据,
#   改判据只改台账,不改本脚本。旧节名「定制存活判据」仍然识别,以兼容旧版台账。
#
# 三种判据形态(写在第 4 列):
#   至少 N 处        特征串在 HEAD 里出现 >= N 次
#   恰好 N 处        特征串在 HEAD 里出现正好 N 次
#   零处             特征串在 HEAD 里零命中
#   中文至少 N 字     HEAD 里该文件的中文汉字 >= N 个(中文化类条目用这一种)
#   路径不存在       HEAD 里没有这个路径(上游整件删除)
#   与上游相同       HEAD 的 blob 与 origin/main 相同(本线交回上游)
#   与上游不同       HEAD 的 blob 与 origin/main 不同(定制仍在)
#
# 表格行形态(第 3 列对"路径不存在/与上游相同/与上游不同"三种判据写 `-`):
#   | ECR-2608-001 | `路径` | `特征串` | 至少 1 处 |
#
# 用法(在仓库根目录执行):
#   python3 kimicode-ecr-check.py            逐条核对,打印通过/不通过
#   python3 kimicode-ecr-check.py --quiet    只打印不通过的
#
# 退出码:全部通过 0;有不通过 1;判据表读不到或格式不对 2。

import os
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.abspath(__file__))
LEDGER = os.path.join(REPO, "docs", "kimi-code定制线ECR变更台账.md")
UPSTREAM = os.environ.get("KIMI_UPSTREAM_REF", "origin/main")

ROW = re.compile(
    r"^\|\s*(ECR-[0-9]{4}-[0-9]{3})\s*\|"
    r"\s*`([^`]+)`\s*\|"
    r"\s*`([^`]*)`\s*\|"
    r"\s*([^\|]+?)\s*\|"
)

AT_LEAST = re.compile(r"至少\s*([0-9]+)\s*处")
EXACT = re.compile(r"恰好\s*([0-9]+)\s*处")
ZERO = re.compile(r"零处")
CJK_AT_LEAST = re.compile(r"中文至少\s*([0-9]+)\s*字")


def git(*args):
    return subprocess.run(
        ["git", "-c", "core.quotepath=false"] + list(args),
        cwd=REPO, capture_output=True, text=True,
    )


def parse_table(text):
    """只解析「定制存在判据」那一节内的表格行。节标题允许带编号前缀。"""
    entries = []
    started = False
    for line in text.splitlines():
        if line.startswith("## "):
            started = ("定制存在判据" in line) or ("定制存活判据" in line)
            continue
        if not started:
            continue
        m = ROW.match(line)
        if m:
            entries.append((m.group(1), m.group(2), m.group(3), m.group(4).strip()))
    return entries


def blob(rev, path):
    r = git("rev-parse", rev + ":" + path)
    return r.stdout.strip() if r.returncode == 0 else None


def check(path, needle, expect):
    """返回 (是否通过, 说明)。"""
    if "路径不存在" in expect:
        if blob("HEAD", path) is None:
            return True, "HEAD 里没有该路径"
        return False, "HEAD 里仍有该路径"

    if "与上游相同" in expect:
        head_b = blob("HEAD", path)
        up_b = blob(UPSTREAM, path)
        if head_b is None:
            return False, "HEAD 里没有该路径"
        if up_b is None:
            return False, "上游已没有该路径(不能判相同)"
        if head_b == up_b:
            return True, "blob " + head_b[:12] + " 与上游相同"
        return False, "blob 与上游不同: HEAD " + head_b[:12] + " / 上游 " + up_b[:12]

    if "与上游不同" in expect:
        head_b = blob("HEAD", path)
        up_b = blob(UPSTREAM, path)
        if head_b is None:
            return False, "HEAD 里没有该路径"
        if up_b is None:
            return True, "上游没有该路径,定制必然仍在"
        if head_b != up_b:
            return True, "blob 与上游不同"
        return False, "blob 与上游相同,定制已不存在"

    # 中文化类:按文件里的中文汉字总数判
    m = CJK_AT_LEAST.search(expect)
    if m:
        r = git("show", "HEAD:" + path)
        if r.returncode != 0:
            return False, "HEAD 里没有该路径"
        n_cjk = len(re.findall(r"[\u4e00-\u9fff]", r.stdout))
        n = int(m.group(1))
        return (n_cjk >= n), "中文汉字 " + str(n_cjk) + " 个,期望至少 " + str(n) + " 个"

    # 内容特征串三类
    r = git("show", "HEAD:" + path)
    if r.returncode != 0:
        return False, "HEAD 里没有该路径"
    count = r.stdout.count(needle)

    m = AT_LEAST.search(expect)
    if m:
        n = int(m.group(1))
        return (count >= n), "命中 " + str(count) + " 次,期望至少 " + str(n) + " 处"
    m = EXACT.search(expect)
    if m:
        n = int(m.group(1))
        return (count == n), "命中 " + str(count) + " 次,期望恰好 " + str(n) + " 处"
    if ZERO.search(expect):
        return (count == 0), "命中 " + str(count) + " 次,期望零处"
    return None, "期望写法无法识别: " + expect


def main():
    quiet = "--quiet" in sys.argv

    if not os.path.isfile(LEDGER):
        print("读不到台账: " + LEDGER)
        return 2

    with open(LEDGER, encoding="utf-8") as f:
        text = f.read()

    entries = parse_table(text)
    if not entries:
        print("台账里没有「定制存在判据」节,或该节的表格格式不符合预期。")
        print("表格行形态: | ECR-2608-001 | `路径` | `特征串` | 至少 1 处 |")
        return 2

    print("判据条数 " + str(len(entries)) + "  (数据源: " + LEDGER + ")")
    print("上游引用 " + UPSTREAM + " = " + git("rev-parse", UPSTREAM).stdout.strip())
    print()

    failed = []
    for ecr, path, needle, expect in entries:
        ok, why = check(path, needle, expect)
        if ok is None:
            failed.append((ecr, path, needle, expect, why))
        elif not ok:
            failed.append((ecr, path, needle, expect, why))
        elif not quiet:
            print("[通过] " + ecr + "  " + why)
            print("       " + path + ("" if needle == "-" else "  特征 " + needle))

    print()
    if not failed:
        print("全部通过。")
        return 0

    print("不通过 " + str(len(failed)) + " 条:")
    for ecr, path, needle, expect, why in failed:
        print("  " + ecr)
        print("     路径  " + path)
        if needle != "-":
            print("     特征  " + needle)
        print("     期望  " + expect)
        print("     实测  " + why)
    return 1


if __name__ == "__main__":
    sys.exit(main())
