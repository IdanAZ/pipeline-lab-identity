/* ---------- boot ---------- */
function shellHTML() {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="top"><button class="btn icon nb" id="navbtn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="side">${ic('menu')}</button>
    <a class="brand" href="#/overview"><svg class="mark" viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="4" width="8" height="6" rx="1.6" class="m1"/><rect x="2" y="18" width="8" height="6" rx="1.6" class="m2"/><rect x="18" y="11" width="8" height="6" rx="1.6" class="m3"/><path d="M10 7h3.5c1.4 0 2.5 1.1 2.5 2.5V12c0 1.1.9 2 2 2M10 21h3.5c1.4 0 2.5-1.1 2.5-2.5V16c0-1.1.9-2 2-2" class="m4"/></svg><span><b>Pipeline Lab</b><small>identity-access data platform</small></span></a>
    <div class="env" data-tip="Environment"><span class="dotok"></span><span class="mono">kestrel-data / prod</span></div>
    <div class="topr"><span class="tclock" data-tip="Demo clock">Fri 11 Dec 2026 · 14:00</span><a class="btn sm pri" href="#/lab" aria-label="Fault lab">${ic('lab')}<span>Fault lab</span></a></div></header>
  <nav class="side" id="side" aria-label="Main">${VIEWS.map(([g, items]) => `<div class="ng"><div class="ngh">${g}</div>${items.map(([v, l, i]) => `<a class="nav-a" href="#/${v}" data-v="${v}">${ic(i)}<span>${l}</span>${v === 'lab' ? '<em>try</em>' : ''}</a>`).join('')}</div>`).join('')}
    <div class="side-f"><p>Synthetic data only. Kestrel Freight is fictional.</p><p>Built by <a href="https://www.linkedin.com/in/idan-azarya/" target="_blank" rel="noopener">Idan Azarya</a></p></div></nav>
  <main id="main" tabindex="-1"></main>`;
}
function boot() {
  const app = $('#app'); app.innerHTML = shellHTML();
  const W = generateWorld(); STATE.W = W; STATE.L = buildLayers(W); STATE.runs = buildHistory(W, STATE.L);
  tipInit(); tipify(app);
  $('#navbtn').addEventListener('click', () => { const o = document.body.classList.toggle('navopen'); $('#navbtn').setAttribute('aria-expanded', o); });
  document.addEventListener('click', e => {
    const cp = e.target.closest('[data-copy]'); if (cp) { const code = cp.closest('.sqlb').querySelector('code').textContent; navigator.clipboard?.writeText(code).then(() => { cp.innerHTML = ic('check') + 'Copied'; setTimeout(() => cp.innerHTML = ic('copy') + 'Copy', 1400); }).catch(() => { }); return; }
    const ps = e.target.closest('[data-presetsql]'); if (ps) { const id = ps.dataset.presetsql; const t = DQ_TESTS.find(x => x.id === id); STATE.sql = t ? `-- test: ${t.id} · ${t.desc}\n${t.sql}` : (PRESETS.find(p => p.id === id) || PRESETS[0]).q; }
    const pt = e.target.closest('[data-presettask]'); if (pt) STATE.sql = `-- ${pt.dataset.presettask}: the model SQL exactly as the pipeline runs it.\n-- Re-running it is safe: every statement is idempotent.\n` + TASK[pt.dataset.presettask].sql;
    const pb = e.target.closest('[data-presettable]'); if (pb) STATE.sql = `SELECT *\nFROM ${pb.dataset.presettable}\nLIMIT 100;`;
    if (e.target.closest('#finMenu2')) { labPause(); LAB.mode = 'menu'; route(); setTimeout(() => $('#tiyRun')?.scrollIntoView({ block: 'center' }), 50); }
  });
  addEventListener('hashchange', route); route();
}
document.addEventListener('DOMContentLoaded', boot);
