// 搜索弹窗：Ctrl/Cmd+K 打开；Pagefind 全静态即时搜索（中文查询自动分词）
import { qs, qsa, on, config, debounce, tr } from './util.js';
let unbind = [];
let bound = false;
let pf = null;         // Pagefind 实例（懒加载）
let pfReady = false;   // 是否可用

// Pagefind 对中日韩不按空格分词的查询无法匹配；这里在浏览器端按字切分后拼空格。
// 例：「静态博客」→「静 态 博 客」；已是空格/英文的查询保持不变。
function segmentChinese(q) {
  return q
    .trim()
    .replace(/[\u4e00-\u9fff]/g, (c) => ' ' + c + ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function loadPagefind() {
  if (pf) return pf;
  try {
    const base = (config().index || '') + '/pagefind/';
    const mod = await import(/* @vite-ignore */ base + 'pagefind.js');
    pf = mod;
    pf.options && await pf.options({ bundlePath: base });
    await (pf.init ? pf.init() : Promise.resolve());
    pfReady = true;
  } catch (e) {
    pfReady = false;
  }
  return pf;
}

function open() { const d = qs('[data-search]'); if (d && !d.open) { d.showModal(); const i = qs('[data-search-input]', d); i && setTimeout(() => i.focus(), 50); loadPagefind(); } }
function close() { const d = qs('[data-search]'); if (d && d.open) d.close(); }

export function init(root = document) {
  qsa('[data-search-open]', root).forEach((b) => { if (!b.dataset.bound) { b.dataset.bound = '1'; b.addEventListener('click', open); } });
  if (bound) return;
  bound = true;
  const d = qs('[data-search]');
  if (!d) return;
  const form = qs('[data-search-form]', d), input = qs('[data-search-input]', d), results = qs('[data-search-results]', d);
  const { index = '' } = config();
  on(document, 'keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); d.open ? close() : open(); }
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName) && !d.open) { e.preventDefault(); open(); }
  });
  qsa('[data-search-close]', d).forEach((b) => on(b, 'click', close));
  on(d, 'click', (e) => { if (e.target === d) close(); });
  on(form, 'submit', (e) => {
    e.preventDefault();
    const kw = input.value.trim();
    if (!kw) return;
    const active = results.querySelector('a.is-active');
    if (active) { location.href = active.href; return; }
    location.href = index + '/search/?q=' + encodeURIComponent(kw);
  });

  // 聚焦即预加载索引，减少首次输入等待
  on(input, 'focus', loadPagefind);

  const run = debounce(async () => {
    const raw = input.value.trim();
    if (raw.length < 2) { results.hidden = true; results.innerHTML = ''; return; }
    await loadPagefind();
    if (!pfReady || !pf) { results.hidden = true; return; }
    try {
      const q = segmentChinese(raw);
      const search = await pf.search(q);
      const items = await Promise.all(search.results.slice(0, 8).map((r) => r.data()));
      results.innerHTML = '';
      if (!items.length) { results.innerHTML = '<div class="n-search-hint">' + tr('没有找到相关文章，回车使用站内搜索') + '</div>'; }
      items.forEach((p, i) => {
        const a = document.createElement('a');
        a.href = String(p.url || '#'); if (i === 0) a.className = 'is-active';
        a.appendChild(document.createTextNode(String((p.meta && p.meta.title) || p.url || '')));
        const sm = document.createElement('small'); sm.textContent = String(p.plain_excerpt || '').replace(/\s+/g, ' ').slice(0, 120); a.appendChild(sm);
        results.appendChild(a);
      });
      results.hidden = false;
    } catch (err) { results.hidden = true; }
  }, 220);
  on(input, 'input', run);
  on(input, 'keydown', (e) => {
    const items = qsa('a', results); if (!items.length) return;
    let i = items.findIndex((a) => a.classList.contains('is-active'));
    if (e.key === 'ArrowDown') { e.preventDefault(); i = (i + 1) % items.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); i = (i - 1 + items.length) % items.length; }
    else return;
    items.forEach((a, k) => a.classList.toggle('is-active', k === i));
  });
}
export function destroy() { unbind.forEach((f) => f()); unbind = []; }
