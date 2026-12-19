+++
title = "读懂 Python 装饰器：从函数是一等公民说起"
date = 2026-12-19
description = "装饰器不是语法魔法，它只是把函数当作值传来传去。拆开看，其实很简单。"
[ taxonomies ]
categories = ["技术"]
tags = ["Python", "装饰器", "编程"]
[ extra ]
+++

很多人第一次见到 `@decorator` 都觉得像魔法。但只要理解一件事——**在 Python 里，函数也是值**——装饰器就变得平平无奇了。

<!-- more -->

## 函数可以像变量一样传递

先看一个最朴素的事实：函数能赋值给变量，也能作为参数传给别的函数。

```python
def greet(name):
    return f"Hello, {name}!"

say = greet          # 函数赋值给变量
print(say("Zola"))   # Hello, Zola!

def call_twice(func, value):
    return func(value) + " " + func(value)

print(call_twice(greet, "World"))
# Hello, World! Hello, World!
```

既然函数能传来传去，我们自然可以写一个函数，它**接收一个函数，返回一个加强版的函数**。这就是装饰器的全部。

## 手写一个计时装饰器

假设想知道某个函数跑了多久。我们不改函数本体，而是包一层：

```python
import time
from functools import wraps

def timer(func):
    @wraps(func)              # 保留原函数的名字、文档字符串
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)   # 调用原函数
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} 耗时 {elapsed:.4f}s")
        return result
    return wrapper
```

注意 `wrapper` 里的 `*args, **kwargs`：它让装饰器能适配任意签名的函数。

## 语法糖 `@`

`@timer` 只是下面这行的简写：

```python
def slow_sum(n):
    time.sleep(0.01)
    return sum(range(n))

# 等价于 slow_sum = timer(slow_sum)
@timer
def slow_sum_v2(n):
    time.sleep(0.01)
    return sum(range(n))

slow_sum_v2(1000)
# slow_sum_v2 耗时 0.0101s
```

所以装饰器在计算函数定义完成后就执行了，它把原函数替换成了 wrapper。

## 带参数的装饰器

如果装饰器本身要带参数，就再多包一层。三层结构看着绕，但每层职责清晰：

```python
def repeat(times):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(times=3)
def say_hi():
    print("hi")

say_hi()
# hi
# hi
# hi
```

最外层 `repeat(times)` 接收装饰器参数，中间层接收函数，最内层才是真正替换原函数的 wrapper。

## 什么时候用装饰器

- **横切关注点**：日志、计时、权限校验、缓存——这些逻辑与业务无关，散落在每个函数里会很脏。
- **声明式表达**：`@app.route("/")` 这类写法让意图一目了然。

需要小心的是：装饰器会改变函数的调用栈，调试时记得看 `@wraps` 是否加上了。

> 一句话总结：装饰器 = 接收函数、返回函数的函数。`@` 只是把"赋值"这一步藏起来了。
