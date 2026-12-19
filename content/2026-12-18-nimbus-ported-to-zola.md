+++
title = "Nimbus 主题移植到 Zola：一次字段映射的实践"
date = 2026-12-18
description = "把 Typecho 主题转成 Zola 主题，难点不在 CSS，而在模板逻辑的重新表达。"
[ taxonomies ]
categories = ["技术"]
tags = ["Zola", "静态博客", "移植"]
[ extra ]
+++

## 为什么要做字段映射

Typecho 的主题是 **PHP 动态模板**，Zola 用的是 **Tera 静态模板**。两者不是语法翻译的关系，而是数据模型的转换：Typecho 的 `$post->title` 运行时来自数据库，Zola 的 `page.title` 构建时来自 Markdown front matter。

<!-- more -->

所以移植的第一步不是改代码，而是列清楚：谁对应谁。

## 几个有意思的对应

| Typecho | Zola |
| --- | --- |
| `$post->content` | `page.content` |
| `Post::wordCount()` | `page.word_count` |
| `Post::readingTime()` | `page.reading_time` |
| `Post::adjacent()` | `page.lower` / `page.higher` |
| `Content::render()['toc']` | `page.toc` |

Zola 原生就提供了字数、阅读时长、目录和上下篇，这让我们省掉了大量 PHP 辅助类。

## 无法直译的部分

依赖数据库的功能——评论、浏览量、点赞、OAuth 登录——不能硬搬。评论改用 Waline，浏览量直接放弃，这样站点才能真正静态化。

> 静态化的本质，是把「运行时查询」提前到「构建时计算」。

```rust
fn main() {
    println!("Hello, Zola!");
}
```

试试切换右上角的亮暗皮肤，还是原来那个味道。
