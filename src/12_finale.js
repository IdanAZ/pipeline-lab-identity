/* ---------- Outcome screen: what the run produced ---------- */
function finaleHTML(R) {
  const F = new Set(R.info.faults), L = R.L, L0 = R.L0, T = R.run.tasks, h = L.G.mart_access_hygiene;
  const nf = F.size; const pub = clk(T.publish_dashboard.end).slice(0, 5);
  const NOUN = { late_file: 'The late file was', schema_change: 'The schema change was', dup_keys: 'The duplicate keys were' };
  const head = nf ? `Recovered and on time. ${nf === 1 ? NOUN[[...F][0]] : 'All ' + nf + ' faults were'} caught, bad rows were held back, and trusted data was live at ${pub}.` : `A clean night. Trusted data was live at ${pub}, ${dur(R.slaMargin)} before the deadline.`;
  const saved = R.unopt - R.sm.cost;
  const kp = [
    ['Rows landed in bronze', R.rowsLanded, '', 'Rows landed'], ['New events in gold', R.newEvents, '', 'New events in gold'], ['Bad rows quarantined', R.quarantined, '', 'Rows quarantined'],
    ['Duplicates dropped', R.dupDropped, '', 'Duplicates dropped'], ['Live before the 06:00 SLA', Math.round(R.slaMargin / 60), ' min', 'Published before SLA'], ['Saved by optimisation', saved, '$', 'Saved by optimisation']];
  const rowsOut = [['gold.fct_access_event', L.G.fct_access_event.length, L.G.fct_access_event.length - L0.G.fct_access_event.length, 'new sign-ins and actions for 11 Dec'], ['gold.dim_identity', L.G.dim_identity.length, R.newVersions, 'SCD2 versions for tonight\u2019s HR changes'], ['gold.fct_entitlement', L.G.fct_entitlement.length, L.G.fct_entitlement.length - L0.G.fct_entitlement.length, 'permissions as of 11 Dec'], ['gold.mart_access_daily', L.G.mart_access_daily.length, L.G.mart_access_daily.length - L0.G.mart_access_daily.length, 'daily rows per app'], ['gold.mart_access_hygiene', L.G.mart_access_hygiene.length, L.G.mart_access_hygiene.length - L0.G.mart_access_hygiene.length, 'accounts with hygiene flags']];
  const today = L.G.mart_access_daily.filter(x => x.event_date === LAB_DAY); const lg = today.reduce((s, x) => s + x.logins, 0), fl = today.reduce((s, x) => s + x.failed_logins, 0);
  const cmp = [];
  if (F.has('late_file')) cmp.push(['Late file', `The job fails at 02:05 with “file not found”, on-call is paged and the dashboard stays empty until someone reruns it. Or it publishes yesterday\u2019s Paylane file and misses ${R.info.newGrants.length} new payment-release grants.`, `The sensor waited 47 minutes without holding a worker, raised one warning at 02:30 and published complete data at ${pub}.`]);
  if (F.has('schema_change')) cmp.push(['Schema change', `The load crashes at 2 a.m. on “'Y' is not a BOOLEAN”. If it gets through, last_logon disappears and ${fmt(R.info.schema.falseDormant)} active accounts look dormant on the morning report.`, `The contract caught it before any table changed. One approval registered v3, ${R.info.schema.rows} rows were replayed and ${R.info.schema.heldEvents} held events were released. Nothing was lost.`]);
  if (F.has('dup_keys')) cmp.push(['Duplicate keys', `${R.info.dup.conflicts} people get the wrong department in their history, ${R.info.dup.wrongEvents} of their sign-ins are reported under it, and ${R.info.dup.logDup} events are counted twice.`, `${R.info.dup.exact} exact repeats and ${R.info.dup.logDup} re-delivered events were dropped, ${R.info.dup.conflicts} conflicts were quarantined and resolved, and every person still has one current version.`]);
  if (!cmp.length) cmp.push(['Normal night', 'Someone checks row counts by hand in the morning and finds problems after people have already used the numbers.', `${R.quarantined} bad rows were held back automatically, 14 tests ran, and the dashboard switched only after they passed.`]);
  const chs = LAB.beats.map((x, j) => [x, j]).filter(([x]) => x.k === 'ch');
  const qs = R.qNew.slice(0, 4);
  return `<section class="finale" aria-labelledby="fin-h">
    <div class="fin-hero"><div class="fin-badge" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="c1"/><path d="m15 24.5 6 6 12-13" class="c2"/></svg></div>
      <div><p class="eyebrow">Outcome · ${esc(nf ? [...F].map(f => FAULTS[f].name).join(' + ') : 'Clean night')} · run ${esc(R.run.run_id.split('__').pop())}</p><h2 id="fin-h" tabindex="-1">${esc(head)}</h2>
      <p class="fin-sub">What you got: a trusted gold dataset for 11 December with <b>${fmt(R.newEvents)}</b> new access events and <b>${R.newVersions}</b> identity changes, a refreshed hygiene mart for <b>${fmt(h.length)}</b> accounts, and an updated Identity Access Analytics dashboard. Every bad row is in quarantine with a reason.</p></div></div>
    <div class="fin-k" role="list">${kp.map(([l, v, u, tip]) => `<div class="fk" role="listitem" data-tip="${tip}"><span class="k">${esc(l)}</span><b>${u === '$' ? '$' : ''}<span class="cnt" data-to="${v}" data-dec="${u === '$' ? 2 : 0}">${u === '$' ? v.toFixed(2) : fmt(v)}</span>${u !== '$' ? `<small>${u}</small>` : ''}</b></div>`).join('')}</div>
    <div class="fin-g">
      <div class="fin-prod" data-tip="Trusted dataset produced"><h3>${ic('db')}The trusted dataset this run produced</h3>
        <div class="tw" tabindex="0" role="region" aria-label="Gold tables, scrollable"><table class="tbl"><thead><tr><th scope="col">Gold table</th><th scope="col" class="r">Rows</th><th scope="col" class="r">This run</th><th scope="col">Contents</th></tr></thead><tbody>${rowsOut.map(([t, n, d, w]) => `<tr><td class="mono">${t}</td><td class="r">${fmt(n)}</td><td class="r up">${d >= 0 ? '+' : ''}${fmt(d)}</td><td class="mu">${w}</td></tr>`).join('')}</tbody></table></div>
        <div class="fin-dash"><div><b>${fmt(lg)}</b><span>sign-ins on 11 Dec</span></div><div><b>${fl}</b><span>failed sign-ins</span></div><div><b>${h.filter(x => x.is_dormant).length}</b><span>dormant accounts</span></div><div class="bad"><b>${h.filter(x => x.is_leaver_with_access).length}</b><span>leavers still enabled</span></div><div><b>${h.filter(x => x.mfa_missing).length}</b><span>accounts without MFA</span></div></div>
        <div class="fin-a"><a class="btn pri" href="#/dashboard">${ic('dash')}Open the dashboard</a><a class="btn" href="#/sql" data-presetsql="tonight">${ic('sql')}Query tonight\u2019s data</a><a class="btn ghost" href="#/dag/${encodeURIComponent(R.run.run_id)}">${ic('dag')}See the run</a></div></div>
      <div class="fin-cmp" data-tip="Without vs with"><h3>Without a pipeline like this vs with it</h3>${cmp.map(([t, a, b]) => `<div class="cmp-r"><span class="cmp-t">${esc(t)}</span><div class="cmp-b"><span class="tagx">Without</span><p>${esc(a)}</p></div><div class="cmp-g"><span class="tagx">With Pipeline Lab</span><p>${esc(b)}</p></div></div>`).join('')}
        <div class="cost"><span>This run <b>${money(R.sm.cost)}</b></span><span>Unoptimised <b>${money(R.unopt)}</b></span><span>Runtime <b>${dur(R.sm.end - secOf(RUN_START))}</b></span></div></div>
    </div>
    <div class="fin-g2">
      <div class="fin-tl" data-tip="Recap timeline"><h3>Recap · select a step to replay it</h3><ol>${chs.map(([x, j]) => `<li><button type="button" data-recap="${j}" class="rc t-${x.tag.toLowerCase()}"><span class="mono">${clk(x.t).slice(0, 5)}</span><span class="tag t-${x.tag.toLowerCase()}">${esc(x.tag)}</span><span>${esc(x.title)}</span></button></li>`).join('')}</ol></div>
      <div class="fin-q" data-tip="Quarantined tonight"><h3>${ic('hold')}Held back tonight</h3>${qs.length ? rowsTable(qs.map(q => ({ model: q.source_model.split('.')[1], record: q.record_key, reason: q.reason })), ['model', 'record', 'reason'], { label: 'Held back tonight' }) : '<p class="mu">Nothing needed to be held back.</p>'}<p class="note">${R.quarantined} rows in total. They never reached gold and can be replayed after a fix.</p></div>
    </div>
    <div class="fin-cta"><button class="btn pri" type="button" id="finReplay">${ic('replay')}Replay this scenario</button><button class="btn" type="button" id="finMenu">${ic('lab')}Try another fault</button><button class="btn" type="button" id="finMenu2" data-tiy="1">${ic('play')}Try it yourself</button></div>
  </section>`;
}
function finaleAnimate(root, instant) {
  const els = $$('.cnt', root); if (instant || reduced()) return;
  const t0 = performance.now(); const D = 1300;
  els.forEach(e => e.textContent = (+e.dataset.dec ? (0).toFixed(2) : '0'));
  const step = now => { const k = Math.min(1, (now - t0) / D), ease = 1 - Math.pow(1 - k, 3); els.forEach(e => { const v = +e.dataset.to * ease, dc = +e.dataset.dec; e.textContent = dc ? v.toFixed(dc) : fmt(Math.round(v)); }); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
