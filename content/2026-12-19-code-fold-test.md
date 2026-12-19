+++
title = "用 Python 写一个命令行待办清单：顺便测试代码折叠"
date = 2026-12-19
description = "一个完整的、可直接运行的 CLI Todo 应用，用来验证长代码块的折叠与展开。"
[ taxonomies ]
categories = ["技术"]
tags = ["Python", "CLI", "代码折叠"]
[ extra ]
+++

这篇主要用来测试长代码块的折叠功能。配置里 `CodeFoldLines = 30`，超过 30 行的代码块应该被自动折叠，并显示"展开全部"按钮。

<!-- more -->

下面是一段完整可运行的命令行待办清单程序，保存为 `todo.py` 即可运行。它支持增、删、查、改完成状态，数据用 JSON 持久化到本地文件。

```python
#!/usr/bin/env python3
"""一个极简的命令行待办清单，数据持久化到 todo.json。"""
import json
import os
from datetime import datetime

DATA_FILE = os.path.join(os.path.dirname(__file__), "todo.json")


def load_tasks():
    """从 JSON 文件加载任务，文件不存在时返回空列表。"""
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def save_tasks(tasks):
    """把任务列表写回 JSON 文件。"""
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(tasks, f, ensure_ascii=False, indent=2)


def next_id(tasks):
    """生成下一个自增 ID。"""
    return max((t["id"] for t in tasks), default=0) + 1


def add_task(title):
    tasks = load_tasks()
    task = {
        "id": next_id(tasks),
        "title": title,
        "done": False,
        "created": datetime.now().isoformat(timespec="seconds"),
    }
    tasks.append(task)
    save_tasks(tasks)
    print(f"已添加 [{task['id']}] {title}")


def list_tasks():
    tasks = load_tasks()
    if not tasks:
        print("暂无任务。")
        return
    print(f"{'ID':<5}{'状态':<8}标题")
    print("-" * 40)
    for t in tasks:
        status = "[x]" if t["done"] else "[ ]"
        print(f"{t['id']:<5}{status:<8}{t['title']}")


def done_task(task_id):
    tasks = load_tasks()
    for t in tasks:
        if t["id"] == task_id:
            t["done"] = True
            save_tasks(tasks)
            print(f"已完成 [{task_id}] {t['title']}")
            return
    print(f"未找到 ID 为 {task_id} 的任务")


def remove_task(task_id):
    tasks = load_tasks()
    remaining = [t for t in tasks if t["id"] != task_id]
    if len(remaining) == len(tasks):
        print(f"未找到 ID 为 {task_id} 的任务")
        return
    save_tasks(remaining)
    print(f"已删除 [{task_id}]")


def show_help():
    print("用法:")
    print("  todo.py add <标题>     添加任务")
    print("  todo.py list           列出任务")
    print("  todo.py done <ID>      标记完成")
    print("  todo.py rm <ID>        删除任务")


def main():
    import sys
    args = sys.argv[1:]
    if not args:
        show_help()
        return
    command = args[0]
    if command == "add" and len(args) > 1:
        add_task(" ".join(args[1:]))
    elif command == "list":
        list_tasks()
    elif command == "done" and len(args) > 1:
        done_task(int(args[1]))
    elif command == "rm" and len(args) > 1:
        remove_task(int(args[1]))
    else:
        show_help()


if __name__ == "__main__":
    main()
```

这段代码有 110 多行，远超 30 行的折叠阈值，页面加载时应该默认折叠，点击"展开全部 · N 行"按钮可展开。看看效果是不是这样。
