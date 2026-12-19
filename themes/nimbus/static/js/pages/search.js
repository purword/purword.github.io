// 搜索结果页：读取 ?q=，用 Pagefind 渲染命中列表
import { qs, config, tr } from '../modules/util.js';

let pf = null;
let pfReady = false;

// 中文查询按字切分，Pagefind 才能匹配（与弹窗 search.js 保持一致）
function segmentChinese(q) {
  return q.trim().replace(/[\u4e00-\u9fff]/g, (c) => ' ' + c + ' ').replace(/\s+/g, ' ').trim();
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

function setStatus(text) {
  const s = qs('#n-search-page-status');
  if (!s) return;
  s.hidden = false;
  s.textContent = text;
}

function render(items, keyword) {
  const hits = qs('#n-search-page-hits');
  if (!hits) return;
  hits.innerHTML = '';
  if (!items.length) {
    hits.hidden = true;
    setStatus(tr('没有找到与「{name}」相关的文章', { name: keyword }));
    return;
  }
  setStatus(tr('「{name}」共找到 {count} 篇相关文章', { name: keyword, count: String(items.length) }));
  items.forEach((p) => {
    const a = document.createElement('a');
    a.className = 'n-search-page-hit';
    a.href = String(p.url || '#');
    const t = document.createElement('strong');
    t.textContent = String((p.meta && p.meta.title) || p.url || '');
    a.appendChild(t);
    const ex = document.createElement('span');
    ex.textContent = String(p.plain_excerpt || '').replace(/\s+/g, ' ').slice(0, 160);
    a.appendChild(ex);
    hits.appendChild(a);
  });
  hits.hidden = false;
}

export async function init(root = document) {
  const input = qs('#n-search-page-input', root);
  const kw = (new URLSearchParams(location.search).get('q') || '').trim();
  if (input) input.value = kw;
  if (!kw) {
    setStatus(tr('输入关键词开始搜索'));
    return;
  }
  await loadPagefind();
  if (!pfReady || !pf) {
    setStatus(tr('搜索索引未就绪，请重新构建站点'));
    return;
  }
  try {
    const search = await pf.search(segmentChinese(kw));
    const items = await Promise.all(search.results.map((r) => r.data()));
    render(items, kw);
  } catch (e) {
    setStatus(tr('搜索失败，请稍后重试'));
  }
}

export function destroy() {}
