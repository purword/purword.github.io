// 纵向时间线：中轴随滚动填充，经过的节点点亮，支持文章/教程/项目筛选
// 移植自 Nimbus 上游 v0.1.26c04b 的 river.js
import { qs, qsa, on } from './util.js';
let unbind = [];
export function init(root = document) {
  destroy();
  const tl = qs('[data-river]', root);
  if (!tl) return;
  const fill = qs('[data-tl-fill]', tl), dots = qsa('.n-tl-item', tl);
  let raf = 0;
  const tick = () => {
    raf = 0;
    const r = tl.getBoundingClientRect(), mid = innerHeight * 0.55;
    const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    if (fill) fill.style.transform = `scaleY(${p})`;
    dots.forEach((d) => d.classList.toggle('is-passed', d.getBoundingClientRect().top < mid));
  };
  unbind.push(on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }));
  unbind.push(on(window, 'resize', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }));

  // 初始：重排左右交错 + 回填每年真实条数 + 进场标记
  let k = 0;
  qsa('.n-tl-year', tl).forEach((year) => {
    const items = qsa('.n-tl-item', year);
    items.forEach((li) => {
      li.classList.toggle('is-left', k % 2 === 0);
      li.classList.toggle('is-right', k % 2 === 1);
      li.classList.add('is-in');
      k++;
    });
    const n = qs('.n-tl-year-head small b', year);
    if (n) n.textContent = String(items.length);
  });

  // 筛选：文章 / 教程 / 项目；隐藏空年份，可见条目重新左右交错
  const btns = qsa('[data-tl-filter]', root);
  const filter = (kind) => {
    btns.forEach((b) => b.classList.toggle('is-on', b.dataset.tlFilter === kind));
    let idx = 0;
    qsa('.n-tl-year', tl).forEach((year) => {
      let any = false;
      qsa('.n-tl-item', year).forEach((li) => {
        const show = kind === 'all' || li.dataset.type === kind;
        li.hidden = !show;
        if (show) { any = true; li.classList.toggle('is-left', idx % 2 === 0); li.classList.toggle('is-right', idx % 2 === 1); li.classList.add('is-in'); idx++; }
      });
      year.hidden = !any;
      const n = qs('.n-tl-year-head small b', year);
      if (n) n.textContent = String(qsa('.n-tl-item:not([hidden])', year).length);
    });
    tick();
  };
  btns.forEach((b) => unbind.push(on(b, 'click', () => filter(b.dataset.tlFilter))));
  tick();
}
export function destroy() { unbind.forEach((f) => f()); unbind = []; }
