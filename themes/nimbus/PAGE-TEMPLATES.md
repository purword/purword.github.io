# Nimbus Zola 主题 · 页面模板选择

等价移植自 Typecho 主题的 `@package custom` 页面模板机制。

## 原理对照

| Typecho | Zola |
|---|---|
| `page-*.php` + `@package custom` 头 | `templates/page-*.html` |
| 后台下拉框选模板 | 页面 front matter 写 `template = "page-xxx.html"` |
| contents 表 `template` 字段 | front matter 的 `template` 键 |
| 核心 `render()` 路由 | Zola 按该键加载模板，未指定则回退 `page.html` |

## 11 个可选模板

| 模板文件 | template 值 | 数据源 |
|---|---|---|
| page-about.html | `page-about.html` | config.extra（AuthorName/AuthorBio/social_links） |
| page-archives.html | `page-archives.html` | 全部文章按年月分组 |
| page-timeline.html | `page-timeline.html` | 全部文章横向时间线 |
| page-links.html | `page-links.html` | `data/links.toml` 或页面 extra.links |
| page-moments.html | `page-moments.html` | `data/moments.toml` |
| page-albums.html | `page-albums.html` | `data/albums.toml` |
| page-bookmarks.html | `page-bookmarks.html` | `data/bookmarks.toml` |
| page-projects.html | `page-projects.html` | `data/projects.toml` |
| page-music.html | `page-music.html` | `config.extra.music.list` |
| page-stats.html | `page-stats.html` | 文章统计（静态可算部分） |
| page-messages.html | `page-messages.html` | Waline 评论墙 |

## 使用方法

新建或编辑任意 `.md`，在 front matter 顶部指定模板即可：

```toml
+++
title = "友链"
template = "page-links.html"

[extra]
+++
```

不写 `template` 则使用默认 `page.html`。

## 数据文件位置

Zola 根目录的 `data/` 下，模板通过 `load_data(path="data/xxx.toml", required=false)` 读取；文件不存在时显示友好提示，不会报错。

## 兼容性说明

- 数据驱动页面（友链/说说/相册/收藏/项目）用静态 TOML 替代原 NimbusKit 数据库；降级提示沿用原主题语义。
- 统计页的浏览量趋势、热门排行依赖服务端数据，静态站未实现，保留提示位。
- 音乐页与全站悬浮播放器共用 `config.extra.music`，与原主题架构一致。
- 页面放入独立 `pages/` section，避免混入按日期排序的文章流。
