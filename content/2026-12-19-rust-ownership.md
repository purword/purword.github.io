+++
title = "Rust 所有权：不用垃圾回收也能保证内存安全"
date = 2026-12-19
description = "所有权、借用、生命周期——Rust 最劝退的三件套，其实只围绕一条规则展开。"
[ taxonomies ]
categories = ["技术"]
tags = ["Rust", "所有权", "内存安全"]
[ extra ]
+++

Rust 不需要 GC，也不靠程序员手动 `free`，却能在编译期杜绝悬垂指针和双重释放。秘密在于一套叫"所有权"的规则。

<!-- more -->

## 三条规则

1. Rust 中每个值都有一个**所有者**（owner）。
2. 同一时刻，一个值**只能有一个**所有者。
3. 所有者离开作用域，值会被**丢弃**（drop）。

先看最直观的：

```rust
fn main() {
    let s = String::from("hello");  // s 是 "hello" 的所有者
    println!("{}", s);
}  // s 离开作用域，内存自动释放——没有 GC，也没有 free()
```

这里的 `String` 分配在堆上，作用域结束时 Rust 自动调用 `drop` 释放它。

## 移动（move）

第二条规则带来一个反直觉的现象：

```rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1;            // s1 的所有权"移动"给了 s2

    // println!("{}", s1);  // 编译错误！s1 已失效
    println!("{}", s2);     // OK
}
```

赋值、传参、函数返回都会发生移动。为什么不让 `s1` 继续可用？因为如果两个变量都指向同一块堆内存，作用域结束时就会 `drop` 两次——这正是 C++ 里经典的 double free。Rust 干脆在编译期禁止它。

对于 `Copy` 类型（整数、布尔、字符等栈上的简单值），赋值是拷贝而非移动：

```rust
let x = 5;
let y = x;          // i32 实现了 Copy，x 依然可用
println!("{} {}", x, y);  // 5 5
```

## 借用（borrow）

如果每次传参都要交出所有权，代码会很难写。于是有了引用：

```rust
fn calculate_length(s: &String) -> usize {
    s.len()
}  // s 只是借用，没有所有权，离开时不会 drop 任何东西

fn main() {
    let s = String::from("hello");
    let len = calculate_length(&s);
    println!("'{}' 的长度是 {}", s, len);  // s 依然可用
}
```

`&s` 是**不可变借用**。Rust 的关键约束是：

> 同一时刻，要么有任意多个不可变引用，要么只有一个可变引用，两者不能共存。

这条规则在编译期消除了数据竞争：

```rust
let mut s = String::from("hello");

let r1 = &s;
let r2 = &s;
println!("{} {}", r1, r2);  // 多个不可变引用，OK

let r3 = &mut s;            // 可变引用
r3.push_str(" world");
// println!("{}", r1);      // 错误：r1 还在有效期内，不能同时有可变借用
```

## 一个常见坑

函数返回引用时，编译器会检查它的生命周期——引用不能比它所指向的数据活得更久：

```rust
// 这样写无法通过编译
// fn dangling() -> &String {
//     let s = String::from("hello");
//     &s   // s 马上要被 drop，返回的引用会悬垂
// }
```

Rust 用生命周期标注在编译期拦截这类错误，运行期永远不会出现悬垂引用。

## 心智模型

把所有权想象成"借东西"：

- **move**：东西直接送人了，你手里没了。
- **borrow**：借给别人看一眼，看完还你。
- **可变借用**：独占使用，别人这期间不能碰。

编译器就是那个严格的图书管理员，借还记录一笔不漏。前期觉得啰嗦，习惯之后会发现——它替你挡掉了整整一类 bug。

> 静态博客的构建期检查，和 Rust 的编译期检查有相似的哲学：**把错误尽量提前到运行之前**。
