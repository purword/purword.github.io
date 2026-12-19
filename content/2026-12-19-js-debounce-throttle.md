+++
title = "防抖与节流：两个高频事件的缰绳"
date = 2026-12-19
description = "搜索框联想、窗口缩放、滚动监听——高频事件不加以控制，页面很快就会卡住。"
[ taxonomies ]
categories = ["技术"]
tags = ["JavaScript", "防抖", "节流", "性能"]
[ extra ]
+++

滚动一下页面，事件可能一秒内触发上百次。如果每次都去查数据库或重排 DOM，浏览器扛不住。防抖和节流就是给这种高频事件套上的缰绳。

<!-- more -->

## 先分清两者

- **防抖（debounce）**：事件停止触发一段时间后才执行。就像电梯关门——不断有人进来，门就一直等，直到没人再进。
- **节流（throttle）**：无论触发多频繁，固定时间内只执行一次。像水龙头限流，拧再大也是那个流量。

一个"等安静下来再做"，一个"按节奏做"。

## 防抖的实现

核心是每次触发都重置定时器：

```javascript
function debounce(fn, delay = 300) {
  let timer = null;

  return function (...args) {
    const context = this;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, delay);
  };
}

// 搜索框：用户停下来 300ms 后才请求
const search = debounce((keyword) => {
  console.log("发起搜索:", keyword);
}, 300);

input.addEventListener("input", (e) => search(e.target.value));
```

注意用 `apply` 保留 `this` 和参数，否则脱离了原来的调用上下文。

## 节流的实现

用一个时间戳记录上次执行时刻：

```javascript
function throttle(fn, interval = 200) {
  let last = 0;

  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

// 滚动时更新进度条，每 200ms 最多一次
window.addEventListener("scroll", throttle(() => {
  updateProgressBar();
}, 200));
```

这个版本的缺点是最后一次触发可能被丢掉。用定时器做一个带尾调用的更稳妥版本：

```javascript
function throttleWithTrailing(fn, interval) {
  let last = 0;
  let timer = null;

  return function (...args) {
    const remaining = interval - (Date.now() - last);

    clearTimeout(timer);
    if (remaining <= 0) {
      last = Date.now();
      fn.apply(this, args);
    } else {
      timer = setTimeout(() => {
        last = Date.now();
        fn.apply(this, args);
      }, remaining);
    }
  };
}
```

## 怎么选

| 场景 | 选择 | 原因 |
| --- | --- | --- |
| 搜索联想 | 防抖 | 只需要最终输入的结果 |
| 表单实时校验 | 防抖 | 停手后再校验，减少打断 |
| 滚动加载更多 | 节流 | 过程中要持续判断位置 |
| 拖拽 / mousemove | 节流 | 需要跟手的连续反馈 |

判断标准其实就一句话：**中间过程重要吗？** 不重要就防抖，重要就节流。

> 浏览器本身也提供了一些替代方案，比如 `requestAnimationFrame` 适合做动画的逐帧节流，IntersectionObserver 可以替代部分滚动监听。能用原生 API 解决时，优先于手写。
