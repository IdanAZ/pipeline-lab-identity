/* ---------- Fault lab: guided scenarios + try-it-yourself, split-screen playback ---------- */
const LAB = { mode: 'menu', faults: [], guided: true, R: null, beats: [], i: 0, timer: null, speed: 1, playing: false, wait: null, committed: false, pane: 'timeline', pick: new Set() };
function sourceFilesHTML(R) {
  const d = '20261211', F = new Set(R.info.faults);
  const rows = [['PeopleCore HR', `peoplecore/cdc/${d}.jsonl.gz`, '01:30', F.has('dup_keys') ? '+ replay file' : 'on time'], ['Directory', `directory/export/incr_${d}${F.has('schema_change') ? '_v3' : ''}.csv`, '01:45', F.has('schema_change') ? 'new format' : 'on time'], ['8 applications', `applogs/event_date=2026-12-11/`, '02:15', F.has('dup_keys') ? '+ re-delivery' : 'on time'], ['ERP · Payments · CRM', 'drops/{erp,pay,crm}/entitlements_' + d + '.csv', '02:30', F.has('late_file') ? 'Paylane missing' : 'on time']];
  return `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">Source</th><th scope="col">File</th><th scope="col">Due</th><th scope="col">Status</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td class="mono small">${esc(r[1])}</td><td class="mono">${r[2]}</td><td>${r[3] === 'on time' ? '<span class="st st-success">On time</span>' : `<span class="st st-deferred">${esc(r[3])}</span>`}</td></tr>`).join('')}</tbody></table></div>`;
}
function buildBeats(R) {
  const run = R.run, F = new Set(R.info.faults), T = run.tasks, B = [];
  const add = (t, o) => B.push({ t, ...o });
  TASKS.forEach(t => { const ti = T[t.id]; add(ti.start, { k: 'task', id: t.id, pr: 1 }); ti.segs.forEach((g, j) => { if (j) add(g.s, { k: 'task', id: t.id, pr: 1 }); }); add(ti.end, { k: 'task', id: t.id, pr: 1, end: true }); taskLogs(run, t.id).forEach(([c, l, m]) => add(secOf(c), { k: 'log', lvl: l, m, id: t.id, pr: 2 })); });
  const ch = (t, title, body, ev, o = {}) => add(t, { k: 'ch', title, body, ev, pr: 3, ...o });
  const t0 = secOf(RUN_START), L = R.L, info = R.info;
  ch(t0, 'Tonight\u2019s run starts', `It is 02:00 on 12 December. The nightly run collects yesterday\u2019s data from four sources and has until 06:00 to publish the identity-access dashboard.${F.size ? ` Injected tonight: ${[...F].map(f => FAULTS[f].name.toLowerCase()).join(', ')}.` : ' Nothing was injected: this is a normal night.'}`, sourceFilesHTML(R), { tag: 'Start' });
  const ingEnd = Math.max(T.ingest_hr_cdc.end, T.ingest_app_logs.end);
  if (F.has('late_file')) {
    const s = T.sense_ent_drops; ch(s.start + 3, 'Paylane\u2019s file is missing', 'Two of the three entitlement files are there, Paylane Payments is not. Instead of failing, the sensor checks again every 5 minutes and gives its worker back in between, so the rest of the pipeline keeps running.', logsHTML(taskLogs(run, 'sense_ent_drops').slice(0, 4)), { tag: 'Detect', fault: 'late_file' });
    ch(secOf('02:30:00'), 'Freshness warning, not a failure', 'At 02:30 the file is officially late. On-call gets a warning, not a page: there is still time before the 06:00 deadline, and the hard stop is 05:00.', `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">Source</th><th scope="col">Expected</th><th scope="col">Warn</th><th scope="col">Error</th><th scope="col">Now</th></tr></thead><tbody><tr><td class="mono">drops/pay</td><td class="mono">02:30</td><td class="mono">02:30</td><td class="mono">05:00</td><td><span class="st st-deferred">Warning</span></td></tr><tr><td class="mono">drops/erp</td><td class="mono">02:30</td><td colspan="2" class="mu">–</td><td><span class="st st-success">Landed 02:01</span></td></tr><tr><td class="mono">drops/crm</td><td class="mono">02:30</td><td colspan="2" class="mu">–</td><td><span class="st st-success">Landed 02:01</span></td></tr></tbody></table></div>`, { tag: 'Alert', fault: 'late_file' });
    ch(secOf('02:30:00') + 1, 'Everything that doesn\u2019t need it carries on', 'Activity data, identities and accounts are already finished and tested. Only the hygiene mart and the dashboard publish wait for the missing file, so nobody sees half of tonight\u2019s numbers.', `<div class="wl"><div><b>Done</b>${['ingest_app_logs', 'stg_access_events', 'dim_identity', 'dim_account', 'fct_access_event', 'dq_gold_checks', 'mart_access_daily'].map(x => `<span class="mono">${x}</span>`).join('')}</div><div><b>Waiting for the file</b>${['ingest_ent_drops', 'stg_entitlements', 'fct_entitlement', 'mart_access_hygiene', 'publish_dashboard'].map(x => `<span class="mono">${x}</span>`).join('')}</div></div>`, { tag: 'Contain', fault: 'late_file' });
    ch(s.end, 'The file lands at 02:47 and is picked up', `The next check finds it. The waiting branch runs straight away, and the file brings something that matters: ${info.newGrants.length} new Payment_Releaser grants that would have been missed with yesterday\u2019s file.`, `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">App</th><th scope="col">User</th><th scope="col">Entitlement</th><th scope="col">Granted</th></tr></thead><tbody>${info.newGrants.map(u => `<tr><td>Paylane</td><td class="mono">${esc(u)}</td><td class="mono">Payment_Releaser</td><td class="mono">2026-12-11</td></tr>`).join('')}</tbody></table></div>`, { tag: 'Recover', fault: 'late_file' });
  }
  if (F.has('schema_change')) {
    const s = T.ingest_dir_accounts, sc = info.schema;
    ch(s.hold - 2, 'Schema drift on the directory export', 'The directory team shipped a new export format overnight. The file header is compared with the registered contract before a single row is written.', `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">Column</th><th scope="col">Contract v2</th><th scope="col">Tonight\u2019s file</th><th scope="col">Verdict</th></tr></thead><tbody>
      <tr><td class="mono">last_logon</td><td class="mono">TIMESTAMP</td><td class="mono">last_logon_at</td><td><span class="st st-failed">Renamed · breaking</span></td></tr>
      <tr><td class="mono">mfa_enabled</td><td class="mono">BOOLEAN</td><td class="mono">'Y' / 'N'</td><td><span class="st st-failed">Type change · breaking</span></td></tr>
      <tr><td class="mono">department_code</td><td class="mu">–</td><td class="mono">VARCHAR</td><td><span class="st st-success">Added · allowed</span></td></tr>
      <tr><td class="mono">7 other columns</td><td class="mu">match</td><td class="mu">match</td><td><span class="st st-success">OK</span></td></tr></tbody></table></div>${rowsTable(sc.sample, ['account_id', 'username', 'mfa_enabled', 'last_logon_at', 'department_code'], { label: 'Raw rows in the new format' })}`, { tag: 'Detect', fault: 'schema_change' });
    ch(s.hold, `Batch held: ${sc.rows} rows, nothing written`, 'The whole file goes to quarantine.batches. Account tables keep last night\u2019s version and wait. Loading it as-is would have been worse than stopping:', `<ul class="imp"><li>${ic('warn')}<span><b>${fmt(sc.falseDormant)} active accounts</b> would lose their last sign-in date and show up as dormant on the morning report.</span></li><li>${ic('warn')}<span>The load would crash on <code>'Y'</code> is not a BOOLEAN, at 2 a.m.</span></li><li>${ic('hold')}<span><b>${sc.heldEvents} sign-in events</b> from a new hire\u2019s account wait until the account exists.</span></li></ul>`, { tag: 'Quarantine', fault: 'schema_change' });
    ch(s.hold + 1, 'Approve the mapping?', 'The data owner gets one alert with a proposed mapping. Approving it registers contract v3 and replays the held batch. Nothing is guessed silently.', `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">From file</th><th scope="col">To contract v3</th><th scope="col">Rule</th></tr></thead><tbody><tr><td class="mono">last_logon_at</td><td class="mono">last_logon</td><td>alias (name similarity 0.92, same type)</td></tr><tr><td class="mono">mfa_enabled 'Y'/'N'</td><td class="mono">mfa_enabled BOOLEAN</td><td class="mono">CASE WHEN 'Y' THEN true WHEN 'N' THEN false END</td></tr><tr><td class="mono">department_code</td><td class="mono">department_code</td><td>new optional column</td></tr></tbody></table></div><div class="decide"><button class="btn pri" type="button" id="approveBtn">${ic('check')}Approve mapping as contract v3</button><span id="apprCd" class="mu" aria-live="polite"></span></div>`, { tag: 'Decide', fault: 'schema_change', decide: true });
    ch(s.approve + 2, 'Replayed under contract v3', `Contract v3 is registered and the ${sc.rows} held rows are replayed through the mapping. The waiting account tables run, and the ${sc.heldEvents} held events are released into gold. Nothing was lost.`, logsHTML(taskLogs(run, 'ingest_dir_accounts').slice(-4)), { tag: 'Recover', fault: 'schema_change' });
  }
  if (F.has('dup_keys')) {
    const dk = info.dup;
    ch(T.ingest_hr_cdc.end, `The HR system sent ${dk.replayed} old changes again`, 'After a failover, PeopleCore replayed part of last week\u2019s change log under a new file name. Bronze keeps it as received, the problem is solved one layer up.', rowsTable(dk.conf.slice(0, 5).map(c => ({ lsn: c.lsn, employee: c.name, first_copy: c.was, resent: c.sent })), ['lsn', 'employee', 'first_copy', 'resent'], { label: 'Conflicting re-sends' }) + `<p class="note">Showing the ${dk.conflicts} copies whose content differs. The other ${dk.exact} are byte-for-byte identical.</p>`, { tag: 'Detect', fault: 'dup_keys' });
    ch(T.stg_employee_changes.end, `${dk.exact} repeats dropped, ${dk.conflicts} conflicts quarantined`, 'Each change has a sequence number (LSN). The first copy wins. Identical repeats are dropped silently; copies that reuse the number with different content are quarantined, because one of them must be wrong.', `<div class="mini3"><div><b>${dk.replayed}</b><span>re-sent changes</span></div><div><b>${dk.exact}</b><span>exact repeats dropped</span></div><div class="q"><b>${dk.conflicts}</b><span>conflicts quarantined</span></div></div>`, { tag: 'Quarantine', fault: 'dup_keys' });
    ch(T.dim_identity.end, 'Identity history stays correct', `Every person still has exactly one current version and no overlapping dates. A point lookup against the HR API confirms the original values, so the ${dk.conflicts} quarantined copies are marked resolved.`, `<div class="tw evw" tabindex="0" role="region" aria-label="Evidence table, scrollable"><table class="tbl ev"><thead><tr><th scope="col">Test</th><th scope="col">Result</th></tr></thead><tbody><tr><td class="mono">unique_lsn</td><td><span class="st st-q">${dk.conflicts} quarantined</span></td></tr><tr><td class="mono">scd2_one_current</td><td><span class="st st-success">Pass</span></td></tr><tr><td class="mono">scd2_no_overlap</td><td><span class="st st-success">Pass</span></td></tr></tbody></table></div><p class="note">Without this, ${dk.conflicts} people would carry the wrong department and ${dk.wrongEvents} of their sign-ins would be reported under it.</p>`, { tag: 'Recover', fault: 'dup_keys' });
  }
  ch(T.stg_access_events.end, 'Silver: cleaned and deduplicated', `Access events are read incrementally from the last watermark. ${fmt(R.landed.logs)} log lines became ${fmt(R.landed.logs - (R.L.M.dropped.logs - R.L0.M.dropped.logs) - (R.qReasons.missing_timestamp || 0))} unique events${F.has('dup_keys') ? `, including ${info.dup.logDup} re-delivered events dropped` : ''}.`, rowsTable(R.qNew.slice(0, 4).map(q => ({ model: q.source_model, record: q.record_key, reason: q.reason })), ['model', 'record', 'reason'], { label: 'Rows quarantined tonight' }), { tag: 'Clean' });
  const ver = L.G.dim_identity.filter(v => v.valid_from.startsWith(LAB_DAY)); const e1 = ver[0] && L.G.dim_identity.filter(v => v.employee_id === ver[0].employee_id).slice(-2);
  ch(T.fct_access_event.end, 'Gold: the star schema is updated', `${fmt(R.newEvents)} new access events join the fact table, each linked to the account and to the version of the person at that moment. ${R.newVersions} people changed tonight, so ${R.newVersions} new SCD2 versions opened.`, e1 && e1.length ? rowsTable(e1.map(v => ({ identity_sk: v.identity_sk, name: v.full_name, department: v.department, status: v.employment_status, valid_from: v.valid_from, is_current: v.is_current })), ['identity_sk', 'name', 'department', 'status', 'valid_from', 'is_current'], { label: 'SCD2 version opened tonight' }) : '', { tag: 'Model' });
  ch(T.dq_gold_checks.end, 'Quality gate passed', `${R.dqPass} of 14 tests pass${R.dqWarn ? ', 1 is a warning that has already recovered' : ''}, none block. Only now may the dashboard switch to tonight\u2019s data.`, `<div class="gate">${DQ_TESTS.map(t => `<span class="${t.id === 'freshness_sources' && R.dqWarn ? 'w' : ''}">${ic(t.id === 'freshness_sources' && R.dqWarn ? 'warn' : 'check')}${esc(t.id)}</span>`).join('')}</div>`, { tag: 'Gate' });
  ch(T.publish_dashboard.end, `Published at ${clk(T.publish_dashboard.end).slice(0, 5)}, ${dur(R.slaMargin)} before the deadline`, 'The dashboard switches to the new data in one step. Here is what this run produced.', '', { tag: 'Publish', final: true });
  B.sort((a, b) => a.t - b.t || a.pr - b.pr);
  return B;
}
// counters at time t
function labCounters(R, t) {
  const T = R.run.tasks, F = new Set(R.info.faults); const done = id => t >= T[id].end; const qb = m => R.qNew.filter(q => q.source_model === m).length;
  const landed = (done('ingest_hr_cdc') ? R.landed.hr : 0) + (done('ingest_dir_accounts') ? R.landed.dir : 0) + (done('ingest_app_logs') ? R.landed.logs : 0) + (done('ingest_ent_drops') ? R.landed.ent : 0);
  const q = (done('stg_employee_changes') ? qb('silver.stg_employee_changes') : 0) + (done('stg_access_events') ? qb('silver.stg_access_events') : 0) + (done('fct_access_event') ? qb('gold.fct_access_event') : 0) + (done('fct_entitlement') ? qb('gold.fct_entitlement') : 0);
  const dup = (done('stg_employee_changes') && F.has('dup_keys') ? R.info.dup.exact : 0) + (done('stg_access_events') ? R.L.M.dropped.logs - R.L0.M.dropped.logs : 0);
  const held = F.has('schema_change') && t >= T.ingest_dir_accounts.hold && t < T.ingest_dir_accounts.approve ? R.info.schema.rows : 0;
  return { landed, gold: done('fct_access_event') ? R.newEvents : 0, q, dup, held, tests: done('dq_gold_checks') ? `${R.dqPass}/14` : '–' };
}
RENDER.lab = (arg) => {
  if (arg && FAULTS[arg] && !(LAB.mode !== 'menu' && LAB.faults.join() === arg)) { setTimeout(() => labStart([arg], true), 0); }
  if (LAB.mode === 'menu' || !LAB.R) return labMenuHTML();
  return labRunHTML();
};
function labMenuHTML() {
  return `<div class="ph"><div><p class="eyebrow">Operate</p><h1>Fault lab</h1><p class="lede">Break tonight\u2019s run on purpose and watch the pipeline detect the problem, quarantine what is wrong and recover in time. Each scenario plays like a short video and ends with what the run produced.</p></div></div>
  <div class="scen">${Object.entries(FAULTS).map(([k, f]) => `<article class="sc" data-tip="Scenario card"><div class="sc-i">${ic(f.icon)}</div><h2>${esc(f.name)}</h2><p class="sc-s">${esc(f.short)}</p><p>${esc(f.desc)}</p><div class="sc-f"><button class="btn pri" type="button" data-play="${k}">${ic('play')}Play scenario</button><span class="mu">about 40 s</span></div></article>`).join('')}</div>
  ${panel('Try it yourself', 'Try it yourself', `<div class="tiy"><div class="tiy-o" role="group" aria-label="Faults to inject">${Object.entries(FAULTS).map(([k, f]) => `<label class="tg"><input type="checkbox" value="${k}" ${LAB.pick.has(k) ? 'checked' : ''}><span><b>${esc(f.name)}</b><small>${esc(f.short)}</small></span></label>`).join('')}</div><div class="tiy-a"><button class="btn pri" type="button" id="tiyRun">${ic('play')}Run tonight\u2019s batch</button><p class="note">Pick any combination, or none for a clean night. The result is written to the run history, the layers, the dashboard and the SQL workbench.</p></div></div>`, { sub: 'Combine faults and run the real pipeline logic on tonight\u2019s synthetic batch.' })}`;
}
function labRunHTML() {
  const R = LAB.R, F = R.info.faults; const title = F.length ? F.map(f => FAULTS[f].name).join(' + ') : 'Clean night';
  return `<div class="labrun" id="labrun">
    <div class="lr-top" data-tip="Scenario controls"><div class="lr-t"><p class="eyebrow">${LAB.guided ? 'Guided scenario' : 'Your run'} · tonight\u2019s batch · 11 Dec data</p><h1>${esc(title)}</h1></div>
      <div class="lr-clock" aria-live="off"><span class="mono" id="simClock">02:00:00</span><small>simulated time</small></div>
      <div class="lr-c"><button class="btn icon" type="button" id="lbPlay" aria-label="Pause">${ic('pause')}</button><button class="btn icon" type="button" id="lbStep" aria-label="Next step">${ic('step')}</button>
        <div class="seg" role="group" aria-label="Speed">${[1, 2, 4].map(s => `<button type="button" data-speed="${s}" aria-pressed="${LAB.speed === s}" class="${LAB.speed === s ? 'on' : ''}">${s}×</button>`).join('')}</div>
        <button class="btn" type="button" id="lbRestart">${ic('replay')}Restart</button><button class="btn ghost" type="button" id="lbExit">Exit</button></div></div>
    <div class="lr-prog" id="lrProg" aria-hidden="true"><i></i></div>
    <div class="split">
      <section class="pane pl" aria-labelledby="h-pipe"><header class="pane-h" data-tip="Pipeline pane"><h2 id="h-pipe">Pipeline</h2><div class="seg sm" role="group" aria-label="Pipeline view">${[['timeline', 'Timeline'], ['graph', 'Graph']].map(([k, l]) => `<button type="button" data-pane="${k}" aria-pressed="${LAB.pane === k}" class="${LAB.pane === k ? 'on' : ''}">${l}</button>`).join('')}</div></header>
        <div class="ctrs" id="ctrs"></div><div id="pipeView"></div></section>
      <section class="pane pr" aria-labelledby="h-story"><header class="pane-h" data-tip="Story pane"><h2 id="h-story">What\u2019s happening</h2><span class="mu" id="chN"></span></header>
        <div id="chCard" class="chcard" aria-live="polite"></div>
        <div class="stream" id="stream" role="log" aria-label="Event stream" tabindex="0"></div></section>
    </div></div><div id="finale"></div>`;
}
function labStart(faults, guided) {
  labPause(); LAB.faults = faults.slice().sort(); LAB.guided = guided; LAB.R = buildLab(LAB.faults); LAB.beats = buildBeats(LAB.R); LAB.i = 0; LAB.committed = false; LAB.mode = 'run'; LAB.wait = null;
  if (STATE.view !== 'lab' || location.hash !== '#/lab') { history.replaceState(null, '', '#/lab'); }
  route(); labPlay();
}
function labCommit() {
  if (LAB.committed) return; LAB.committed = true; const R = LAB.R; STATE.labN++; R.run.run_id = 'lab__2026-12-12T02:00__' + STATE.labN;
  STATE.W = R.W; STATE.L = R.L; STATE.lab = R; STATE.labs[R.run.run_id] = R; STATE.runs.push(R.run); STATE.sel.run = R.run.run_id; duckInvalidate();
}
function labPause() { clearTimeout(LAB.timer); LAB.timer = null; LAB.playing = false; clearInterval(LAB.cd); const b = $('#lbPlay'); if (b) { b.innerHTML = ic('play'); b.setAttribute('aria-label', 'Play'); } }
function labPlay() { if (LAB.mode === 'done') return; LAB.playing = true; const b = $('#lbPlay'); if (b) { b.innerHTML = ic('pause'); b.setAttribute('aria-label', 'Pause'); } labTick(); }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function labTick() {
  clearTimeout(LAB.timer); if (!LAB.playing) return;
  if (LAB.i >= LAB.beats.length) { labFinish(); return; }
  const b = LAB.beats[LAB.i]; labApply(LAB.i); LAB.i++;
  if (b.k === 'ch' && b.decide && !LAB.R.approved) { labAwait(); return; }
  if (b.k === 'ch' && b.final) { LAB.timer = setTimeout(labFinish, 1400 / LAB.speed); return; }
  const next = LAB.beats[LAB.i]; const d = b.k === 'ch' ? 3600 : next && next.t === b.t ? 90 : b.k === 'log' ? 260 : 200;
  LAB.timer = setTimeout(labTick, d / LAB.speed);
}
function labAwait() {
  LAB.playing = false; let n = LAB.guided ? 8 : 15; const cd = $('#apprCd'); const set = () => { if (cd) cd.textContent = `Auto-approves in ${n}s (as the data owner would)`; };
  set(); clearInterval(LAB.cd); LAB.cd = setInterval(() => { n--; set(); if (n <= 0) labApprove(); }, 1000);
}
function labApprove() { clearInterval(LAB.cd); LAB.R.approved = true; const b = $('#approveBtn'); if (b) { b.disabled = true; b.innerHTML = ic('check') + 'Approved · contract v3 registered'; } const cd = $('#apprCd'); if (cd) cd.textContent = ''; LAB.playing = true; const p = $('#lbPlay'); if (p) { p.innerHTML = ic('pause'); p.setAttribute('aria-label', 'Pause'); } LAB.timer = setTimeout(labTick, 900 / LAB.speed); }
function labApply(i) { // render state as of beat i
  const R = LAB.R, b = LAB.beats[i]; const t = b.t; const run = R.run;
  const c = $('#simClock'); if (c) c.textContent = clk(t);
  const p = $('#lrProg i'); if (p) p.style.width = pct(i + 1, LAB.beats.length) + '%';
  const k = labCounters(R, t); const ct = $('#ctrs');
  if (ct) ct.innerHTML = [['Rows landed', k.landed, 'Rows landed'], ['New events in gold', k.gold, 'New events in gold'], ['Quarantined', k.q, 'Rows quarantined'], ['Duplicates dropped', k.dup, 'Duplicates dropped'], ...(R.info.faults.includes('schema_change') ? [['Held batch rows', k.held, 'Held batch rows']] : []), ['Tests', k.tests, 'Quality tests passed']].map(([l, v, tip]) => `<div class="ctr" data-tip="${tip}"><b>${typeof v === 'number' ? fmt(v) : v}</b><span>${l}</span></div>`).join('');
  const pv = $('#pipeView'); if (pv) pv.innerHTML = LAB.pane === 'graph' ? `<div class="dagwrap">${dagSVG(run, { at: t })}</div>` : ganttHTML(run, { at: t });
  // chapter
  let ci = -1; for (let j = i; j >= 0; j--) if (LAB.beats[j].k === 'ch') { ci = j; break; }
  const chs = LAB.beats.map((x, j) => [x, j]).filter(([x]) => x.k === 'ch'); const cn = chs.findIndex(([, j]) => j === ci);
  if (ci >= 0 && $('#chCard') && $('#chCard').dataset.ci !== String(ci)) {
    const x = LAB.beats[ci]; const cc = $('#chCard'); cc.dataset.ci = ci;
    cc.innerHTML = `<div class="ch-h"><span class="tag t-${x.tag.toLowerCase()}">${esc(x.tag)}</span><span class="mono mu">${clk(x.t)}</span>${x.fault ? `<span class="mu">${esc(FAULTS[x.fault].name)}</span>` : ''}</div><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>${x.ev ? `<div class="chev">${x.ev}</div>` : ''}`;
    if (!reduced()) { cc.classList.remove('in'); void cc.offsetWidth; cc.classList.add('in'); }
    if (x.decide && R.approved) { const ab = $('#approveBtn'); if (ab) { ab.disabled = true; ab.innerHTML = ic('check') + 'Approved · contract v3 registered'; } }
    const n = $('#chN'); if (n) n.textContent = `Step ${cn + 1} of ${chs.length}`; tipify(cc);
  }
  // stream: last 7 log lines up to t
  const st = $('#stream'); if (st) { const logs = []; for (let j = 0; j <= i; j++) if (LAB.beats[j].k === 'log') logs.push(LAB.beats[j]); st.innerHTML = logs.slice(-7).map(l => `<div class="ll ${l.lvl.toLowerCase()}"><span class="lt">${clk(l.t)}</span><span class="lv">${l.lvl}</span><span class="lm"><b class="mono">${esc(l.id)}</b> ${esc(l.m)}</span></div>`).join(''); }
}
function labFinish() {
  labPause(); LAB.mode = 'done'; LAB.i = LAB.beats.length; labApply(LAB.beats.length - 1); labCommit();
  const f = $('#finale'); if (!f) return; f.innerHTML = finaleHTML(LAB.R); tipify(f); finaleAnimate(f);
  const b = $('#lbPlay'); if (b) { b.disabled = true; }
  const h = $('#fin-h'); if (h) { f.querySelector('.finale').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); }
}
function labJump(ci) { labPause(); LAB.mode = 'run'; route(); LAB.i = ci; labApply(ci); LAB.i = ci + 1; $('#labrun').scrollIntoView({ block: 'start' }); const b = $('#lbPlay'); if (b) b.disabled = false; }
RENDER.lab_after = () => {
  const v = $('#view');
  if (LAB.mode !== 'menu' && LAB.R) { if (LAB.i > 0) labApply(Math.min(LAB.i, LAB.beats.length) - 1); if (LAB.mode === 'done') { const f = $('#finale'); f.innerHTML = finaleHTML(LAB.R); tipify(f); finaleAnimate(f, true); $('#lbPlay').disabled = true; } }
  v.addEventListener('click', e => {
    const pl = e.target.closest('[data-play]'); if (pl) { labStart([pl.dataset.play], true); return; }
    if (e.target.closest('#tiyRun')) { const fs = $$('.tiy-o input:checked', v).map(x => x.value); LAB.pick = new Set(fs); labStart(fs, false); return; }
    if (e.target.closest('#lbPlay')) { if (LAB.playing) labPause(); else if (LAB.beats[LAB.i - 1]?.decide && !LAB.R.approved) labAwait(); else labPlay(); return; }
    if (e.target.closest('#lbStep')) { labPause(); if (LAB.beats[LAB.i - 1]?.decide && !LAB.R.approved) { labApprove(); labPause(); } let j = LAB.i; while (j < LAB.beats.length && LAB.beats[j].k !== 'ch') j++; if (j >= LAB.beats.length) { labFinish(); return; } LAB.i = j; labApply(j); LAB.i = j + 1; if (LAB.beats[j].final) labFinish(); else if (LAB.beats[j].decide && !LAB.R.approved) labAwait(); return; }
    if (e.target.closest('#lbRestart')) { labStart(LAB.faults, LAB.guided); return; }
    if (e.target.closest('#lbExit')) { labPause(); LAB.mode = 'menu'; route(); return; }
    if (e.target.closest('#approveBtn')) { labApprove(); return; }
    const sp = e.target.closest('[data-speed]'); if (sp) { LAB.speed = +sp.dataset.speed; $$('[data-speed]', v).forEach(x => { x.classList.toggle('on', x === sp); x.setAttribute('aria-pressed', x === sp); }); return; }
    const pn = e.target.closest('[data-pane]'); if (pn) { LAB.pane = pn.dataset.pane; $$('[data-pane]', v).forEach(x => { x.classList.toggle('on', x === pn); x.setAttribute('aria-pressed', x === pn); }); labApply(Math.max(0, Math.min(LAB.i, LAB.beats.length) - 1)); return; }
    const rc = e.target.closest('[data-recap]'); if (rc) { labJump(+rc.dataset.recap); return; }
    if (e.target.closest('#finReplay')) { labStart(LAB.faults, LAB.guided); return; }
    if (e.target.closest('#finMenu')) { labPause(); LAB.mode = 'menu'; route(); return; }
  });
};
