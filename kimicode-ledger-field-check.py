#!/usr/bin/env python3
# kimicode-ledger-field-check.py -- 台账七字段完整性核查
#
# 是什么:按台账每个条目核对七字段是否齐全,报告缺项。
#
# 为什么需要它(第一性原理):
#   台账第二节的维护纪律要求每条七字段齐全,缺一项视为未登记。但早期条目(2026-10
#   至 11 月上旬)登记时结构未按现行七字段展开,字段名称与顺序不统一。手工逐条核对
#   62 条不可靠,且每轮新增条目后须重核。故以脚本承担,判据显式化。
#
# 为什么用冻结清单而不是一律报错:
#   早期条目的缺项属历史事实,补写须依据当时的实施记录,不得凭推测填空。若脚本一律
#   报失败,则每一次运行都失败,失去判别力。故采棘轮式做法:已知缺项冻结于基线,
#   新增条目必须齐全,新出现的缺项即报错。
#
# 字段判据(每项接受若干同义写法,因早期条目命名不统一):
#   动机       "1. 动机" / "1.动机" / "动机:"
#   改动内容   "改动内容" / "改动范围" / "处置内容" / "实施内容" / "改了什么"
#   权衡记录   "权衡记录" / "力度取舍" / "已知代价" / "代价与边界" / "风险登记"
#              / "冲突面代价登记" / "处置决定" / "冲突处置" / "权衡" / "取舍"
#   实施提交   "实施提交" / "提交:"
#   验证证据   "验证证据" / "验证到什么程度" / "验证方法" / "证据出处" / "验证:"
#   状态       "现状:" / "现状：" / "状态:" / "状态："
#   期后注记   "期后注记" / "【2026"  (此字段允许为空,不作缺项计)
#
# 用法(在仓库根目录执行):
#   python3 kimicode-ledger-field-check.py                逐条报告
#   python3 kimicode-ledger-field-check.py --quiet        只报缺项汇总
#   python3 kimicode-ledger-field-check.py --update-baseline  把当前缺项写入基线
#
# 退出码:无新增缺项 0;有新增缺项 1;台账读不到 2。

import json
import os
import re
import sys

REPO = os.path.dirname(os.path.abspath(__file__))
LEDGER = os.path.join(REPO, "docs", "kimi-code定制线ECR变更台账.md")
BASELINE = os.path.join(REPO, "kimicode-ledger-fields.json")

FIELDS = {
    "动机": ["1. 动机", "1.动机", "动机:", "动机："],
    "改动内容": ["改动内容", "改动范围", "处置内容", "实施内容", "改了什么"],
    "权衡记录": [
        "权衡记录",
        "力度取舍",
        "已知代价",
        "代价与边界",
        "风险登记",
        "冲突面代价登记",
        "处置决定",
        "冲突处置",
        "权衡",
        "取舍",
    ],
    "实施提交": ["实施提交", "提交:"],
    "验证证据": ["验证证据", "验证到什么程度", "验证方法", "证据出处", "验证:"],
    "状态": ["现状:", "现状：", "状态:", "状态："],
}

ENTRY = re.compile(r"^### (ECR-[0-9]{4}-[0-9]{3})")
HEADING = re.compile(r"^#{2,6} ")


def parse_entries(text):
    lines = text.splitlines()
    out = {}
    for i, line in enumerate(lines):
        m = ENTRY.match(line)
        if not m:
            continue
        nxt = len(lines)
        for j in range(i + 1, len(lines)):
            if HEADING.match(lines[j]):
                nxt = j
                break
        body = lines[i + 1:nxt]
        while body and (not body[-1].strip() or body[-1].strip() == "---"):
            body.pop()
        out[m.group(1)] = "\n".join(body)
    return out


def missing_fields(body):
    miss = []
    for name, aliases in FIELDS.items():
        if not any(a in body for a in aliases):
            miss.append(name)
    return miss


def main():
    quiet = "--quiet" in sys.argv
    update = "--update-baseline" in sys.argv

    if not os.path.isfile(LEDGER):
        print("读不到台账: " + LEDGER)
        return 2

    with open(LEDGER, encoding="utf-8") as f:
        entries = parse_entries(f.read())

    if not entries:
        print("台账里没有条目。")
        return 2

    gaps = {}
    for ecr, body in sorted(entries.items()):
        miss = missing_fields(body)
        if miss:
            gaps[ecr] = miss

    baseline = {}
    if os.path.isfile(BASELINE):
        with open(BASELINE, encoding="utf-8") as f:
            baseline = json.load(f).get("frozen", {})

    if update:
        payload = {
            "说明": "台账七字段缺项冻结清单。由 kimicode-ledger-field-check.py --update-baseline 生成。"
                    "新增条目必须七字段齐全;修复已有缺项后运行本命令下调冻结项。",
            "冻结条数": len(gaps),
            "frozen": gaps,
        }
        os.makedirs(os.path.dirname(BASELINE), exist_ok=True)
        with open(BASELINE, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print("已写入基线: " + BASELINE)
        print("冻结缺项条数 " + str(len(gaps)))
        return 0

    new_gaps = [ecr for ecr in gaps if ecr not in baseline]
    fixed = [ecr for ecr in baseline if ecr not in gaps]
    changed = [
        ecr for ecr in gaps
        if ecr in baseline and sorted(gaps[ecr]) != sorted(baseline[ecr])
    ]

    print("条目数 " + str(len(entries)) + "  (数据源: " + LEDGER + ")")
    print("冻结缺项 " + str(len(baseline)) + " 条, 当前缺项 " + str(len(gaps)) + " 条")
    print()

    if not quiet:
        for ecr in sorted(gaps):
            mark = "新增" if ecr in new_gaps else ("变动" if ecr in changed else "已冻结")
            print("[" + mark + "] " + ecr + "  缺 " + "、".join(gaps[ecr]))

    print()
    if not new_gaps and not changed:
        print("无新增缺项。")
        if fixed:
            print("较基线已补齐 " + str(len(fixed)) + " 条: " + "、".join(fixed[:20]))
            print("运行 --update-baseline 可下调冻结项。")
        return 0

    if new_gaps:
        print("新增缺项 " + str(len(new_gaps)) + " 条: " + "、".join(new_gaps))
    if changed:
        print("缺项内容变动 " + str(len(changed)) + " 条: " + "、".join(changed))
    print("新增条目必须七字段齐全;历史缺项属既定事实,补写须依据当时的实施记录。")
    return 1


if __name__ == "__main__":
    sys.exit(main())
