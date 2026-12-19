// 杂志首页交互（Zola 移植精简版）：卡片堆随鼠标倾斜 + Bento 卡片光斑跟随指针
// 上游完整版还含音乐卡联动，Zola 版 Bento 无音乐 tile，故省略。
import { qs, qsa, on, prefersReduced } from './util.js';
let offs = [];

export function init(root = document) {
  destroy();
  const stack = qs('[data-cover-stack]', root);
  if (stack && !prefersReduced() && matchMedia('(pointer: fine)').matches) {
    let raf = 0;
    const cover = stack.closest('[data-cover]') || stack;
    offs.push(on(cover, 'pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = stack.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        stack.style.setProperty('--rx', (x * 14).toFixed(2) + 'deg');
        stack.style.setProperty('--ry', (-y * 10).toFixed(2) + 'deg');
      });
    }));
    offs.push(on(cover, 'pointerleave', () => {
      stack.style.removeProperty('--rx');
      stack.style.removeProperty('--ry');
    }));
  }
  qsa('.n-bento-tile', root).forEach((t) => offs.push(on(t, 'pointermove', (e) => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  })));
}

export function destroy() { offs.forEach((f) => f()); offs = []; }
