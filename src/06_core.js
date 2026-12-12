/* ---------- UI core: helpers, state, icons, tooltips, router ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n == null ? '–' : Number(n).toLocaleString('en-US');
const money = n => '$' + n.toFixed(2);
const dur = s => { s = Math.round(s); if (s < 60) return s + 's'; const m = Math.floor(s / 60), r = s % 60; if (m < 60) return m + 'm ' + pad(r) + 's'; return Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm'; };
const pct = (a, b) => b ? (100 * a / b) : 0;
const STATE = { W: null, L: null, runs: [], labN: 0, labs: {}, lab: null, sel: {}, view: 'overview' };
const LAYER_NAME = { ingest: 'Ingest', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', check: 'Quality gate', serve: 'Serving' };
const ST_NAME = { success: 'Success', running: 'Running', failed: 'Failed', retry_wait: 'Up for retry', deferred: 'Waiting (rescheduled)', held: 'Held by contract', queued: 'Queued', waiting: 'Waiting on upstream', skipped: 'Skipped' };
const IC = {
  overview: '<path d="M3 3h6v8H3zM11 3h6v5h-6zM11 10h6v7h-6zM3 13h6v4H3z"/>',
  lab: '<path d="M7 2v5L3 15a1.6 1.6 0 0 0 1.4 2.4h11.2A1.6 1.6 0 0 0 17 15l-4-8V2"/><path d="M6 2h8M5.5 12h9"/>',
  dag: '<circle cx="4" cy="10" r="2"/><circle cx="16" cy="4.5" r="2"/><circle cx="16" cy="15.5" r="2"/><circle cx="10" cy="10" r="2"/><path d="M6 10h2M11.7 9l2.6-3.2M11.7 11l2.6 3.2"/>',
  layers: '<path d="M10 2.5 18 6.5l-8 4-8-4z"/><path d="m2 10 8 4 8-4"/><path d="m2 13.5 8 4 8-4"/>',
  quality: '<path d="M10 2 3.5 4.5v5c0 4 2.8 7 6.5 8.5 3.7-1.5 6.5-4.5 6.5-8.5v-5z"/><path d="m7 10 2.2 2.2L13.5 8"/>',
  schema: '<rect x="2.5" y="3" width="15" height="14" rx="1.5"/><path d="M2.5 7.5h15M7.5 7.5V17"/>',
  lineage: '<circle cx="4" cy="5" r="1.8"/><circle cx="4" cy="15" r="1.8"/><circle cx="16" cy="10" r="1.8"/><path d="M5.8 5c4 0 4 5 8.4 5M5.8 15c4 0 4-5 8.4-5"/>',
  perf: '<path d="M3 15a7 7 0 1 1 14 0"/><path d="m10 15 3.5-5"/><path d="M3 15h14"/>',
  sql: '<path d="M3.5 4.5h13v11h-13z"/><path d="m6.5 8 2 2-2 2M10.5 12.5h3"/>',
  dash: '<path d="M3 17V9M8 17V4M13 17v-6M18 17H2"/>',
  mgr: '<circle cx="10" cy="6.5" r="3"/><path d="M4 17c.6-3.3 3-5 6-5s5.4 1.7 6 5"/>',
  play: '<path d="M6 4v12l10-6z" fill="currentColor" stroke="none"/>', pause: '<path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor" stroke="none"/>',
  step: '<path d="M5 4v12l8-6z" fill="currentColor" stroke="none"/><path d="M15 4v12"/>', replay: '<path d="M4 10a6 6 0 1 0 2-4.5"/><path d="M4 3v3.5h3.5"/>',
  clock: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/>', dup: '<rect x="3" y="3" width="10" height="10" rx="1.5"/><path d="M7 17h9a1 1 0 0 0 1-1V7"/>',
  check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>', x: '<path d="m5 5 10 10M15 5 5 15"/>', warn: '<path d="M10 3 2.5 16.5h15z"/><path d="M10 8.5v3.5M10 14.3v.2"/>',
  arrow: '<path d="M4 10h12M11 5l5 5-5 5"/>', menu: '<path d="M3 5.5h14M3 10h14M3 14.5h14"/>', ext: '<path d="M8 4H4v12h12v-4M11 3h6v6M17 3l-8 8"/>',
  db: '<ellipse cx="10" cy="4.5" rx="6.5" ry="2.3"/><path d="M3.5 4.5v11c0 1.3 2.9 2.3 6.5 2.3s6.5-1 6.5-2.3v-11M3.5 10c0 1.3 2.9 2.3 6.5 2.3s6.5-1 6.5-2.3"/>',
  dl: '<path d="M10 3v10M5.5 9 10 13.5 14.5 9M4 17h12"/>', copy: '<rect x="6.5" y="6.5" width="10" height="10" rx="1.5"/><path d="M13.5 6.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1h2.5"/>',
  shield: '<path d="M10 2 3.5 4.5v5c0 4 2.8 7 6.5 8.5 3.7-1.5 6.5-4.5 6.5-8.5v-5z"/>', hold: '<rect x="4" y="9" width="12" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>',
  info: '<circle cx="10" cy="10" r="7.2"/><path d="M10 9v4.6M10 6.4v.2"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${IC[n] || ''}</svg>`;
const statePill = st => `<span class="st st-${st}">${esc(ST_NAME[st] || st)}</span>`;
const layerChip = l => `<span class="lchip l-${l}">${esc(LAYER_NAME[l] || l)}</span>`;
// ---- tooltips: any [data-tip] (key into TIPS) or [data-tipt] (inline text) ----
let tipEl, tipCur, tipT, tipH;
function tipText(el) { const k = el.dataset.tip; if (k && TIPS[k]) return [el.dataset.tiph || k, TIPS[k]]; if (el.dataset.tipt) return [el.dataset.tiph || '', el.dataset.tipt]; return null; }
function tipify(root = document) {
  $$('[data-tip],[data-tipt]', root).forEach((el, i) => {
    if (el.dataset.tipd) return; const t = tipText(el); if (!t) return;
    const focusable = el.matches('a,button,input,select,textarea,[tabindex]');
    if (!focusable && !el.closest('a,button')) el.tabIndex = 0;
    el.dataset.tipd = '1';
    if (!el.getAttribute('aria-label') && !el.closest('svg')) { const id = 'tp' + Math.random().toString(36).slice(2, 9); const d = document.createElement('span'); d.id = id; d.className = 'sr'; d.textContent = (t[0] ? t[0] + ': ' : '') + t[1]; $('#tipstore').appendChild(d); el.setAttribute('aria-describedby', id); }
  });
}
function tipInit() {
  tipEl = document.createElement('div'); tipEl.id = 'gtip'; tipEl.hidden = true; tipEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(tipEl);
  const st = document.createElement('div'); st.id = 'tipstore'; st.hidden = true; document.body.appendChild(st);
  const show = (el, m) => { const t = tipText(el); if (!t) return; clearTimeout(tipH); tipCur = el; tipEl.innerHTML = (t[0] ? `<b>${esc(t[0])}</b>` : '') + `<span>${esc(t[1])}</span>`; tipEl.hidden = false; place(el, m); };
  const place = (el, m) => { const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight; tipEl.style.maxWidth = Math.min(330, vw - 16) + 'px'; tipEl.style.left = '0px'; tipEl.style.top = '0px'; const w = tipEl.offsetWidth, h = tipEl.offsetHeight; let x = (m && r.width > 360 ? m.x : r.left + r.width / 2) - w / 2; x = Math.max(8, Math.min(x, vw - w - 8)); let y = r.bottom + 8; if (y + h > vh - 8) y = Math.max(8, r.top - h - 8); tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; };
  const hide = () => { tipCur = null; tipEl.hidden = true; };
  const tgt = e => e.target.closest && e.target.closest('[data-tipd]');
  document.addEventListener('mouseover', e => { const t = tgt(e); if (!t) { if (tipCur) { clearTimeout(tipH); tipH = setTimeout(hide, 120); } return; } if (t === tipCur) { clearTimeout(tipH); return; } clearTimeout(tipT); const m = { x: e.clientX, y: e.clientY }; tipT = setTimeout(() => show(t, m), tipCur ? 40 : 280); });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget || !tgt({ target: e.relatedTarget })) { clearTimeout(tipT); clearTimeout(tipH); tipH = setTimeout(hide, 120); } });
  document.addEventListener('focusin', e => { const t = tgt(e); if (t && t.matches(':focus-visible')) show(t); else if (tipCur) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  document.addEventListener('click', e => { const t = tgt(e); if (t && matchMedia('(hover:none)').matches && !e.target.closest('a,button,input,select,textarea,.clk')) { if (tipCur === t) hide(); else show(t, { x: e.clientX, y: e.clientY }); } else if (!t) hide(); });
  addEventListener('scroll', hide, true);
}
// ---- panels & kpis ----
const panel = (title, tip, body, opt = {}) => `<section class="pn ${opt.cls || ''}" ${opt.id ? `id="${opt.id}"` : ''} aria-labelledby="${opt.hid || ('h-' + title.replace(/\W+/g, '').toLowerCase())}">
  <header class="pn-h" data-tip="${esc(tip)}"><div><h2 id="${opt.hid || ('h-' + title.replace(/\W+/g, '').toLowerCase())}">${esc(title)}</h2>${opt.sub ? `<p>${opt.sub}</p>` : ''}</div>${opt.right || ''}</header>
  <div class="pn-b ${opt.bcls || ''}">${body}</div></section>`;
const kpi = (label, value, foot, opt = {}) => `<div class="kpi ${opt.cls || ''}" data-tip="${esc(opt.tip || label)}"><div class="k">${esc(label)}</div><div class="v">${value}</div>${foot ? `<div class="f">${foot}</div>` : ''}</div>`;
// ---- router ----
const VIEWS = [
  ['Operate', [['overview', 'Overview', 'overview'], ['lab', 'Fault lab', 'lab'], ['dag', 'DAG & runs', 'dag']]],
  ['Data', [['layers', 'Layers', 'layers'], ['quality', 'Data quality', 'quality'], ['schema', 'Schema & CDC', 'schema'], ['lineage', 'Lineage', 'lineage']]],
  ['Optimise', [['performance', 'Performance & cost', 'perf']]],
  ['Explore', [['sql', 'SQL workbench', 'sql'], ['dashboard', 'Serving dashboard', 'dash']]],
  ['About', [['managers', 'For managers', 'mgr']]]
];
const RENDER = {};
function go(v) { location.hash = '#/' + v; }
function route() {
  const h = (location.hash || '#/overview').replace(/^#\/?/, ''); const [v, arg] = h.split('/');
  const view = RENDER[v] ? v : 'overview'; STATE.view = view;
  $$('.nav-a').forEach(a => { const on = a.dataset.v === view; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.remove('navopen'); $('#navbtn')?.setAttribute('aria-expanded', 'false');
  if (STATE.view !== 'lab' && LAB.timer) labPause();
  const main = $('#main'); main.innerHTML = '<div class="view" id="view">' + RENDER[view](arg ? decodeURIComponent(arg) : null) + '</div>'; main.dataset.view = view;
  const title = VIEWS.flatMap(g => g[1]).find(x => x[0] === view)[1]; document.title = `${title} · Pipeline Lab`;
  (RENDER[view + '_after'] || (() => { }))(arg); tipify(main);
  if (!route.first) { main.focus({ preventScroll: true }); scrollTo(0, 0); } route.first = false;
}
route.first = true;
