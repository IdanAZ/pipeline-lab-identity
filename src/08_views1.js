/* ---------- Overview + DAG & runs ---------- */
const SOURCES = [
  { id: 'hr', sys: 'PeopleCore HR', fmt: 'CDC · JSON lines', cad: 'nightly · ~8 changes', table: 'hr_employees_cdc', tip: 'Source: HR' },
  { id: 'dir', sys: 'Corporate directory', fmt: 'Incremental CSV', cad: 'nightly · by modified_at', table: 'dir_accounts', tip: 'Source: directory' },
  { id: 'logs', sys: '8 applications', fmt: 'Access logs · JSON', cad: 'nightly partition', table: 'app_access_events', tip: 'Source: app logs' },
  { id: 'ent', sys: 'ERP · Payments · CRM', fmt: 'CSV drops (SFTP)', cad: 'nightly full snapshot', table: 'ent_drops', tip: 'Source: CSV drops' }];
function lastRun() { return STATE.runs[STATE.runs.length - 1]; }
function runsStats() {
  const R = STATE.runs.filter(r => r.kind === 'scheduled'); const durs = R.map(r => r.end - secOf(RUN_START)).sort((a, b) => a - b);
  return { p50: durs[Math.floor(durs.length / 2)], cost: R.reduce((s, r) => s + r.cost, 0) / R.length, q: STATE.runs.reduce((s, r) => s + r.quarantined, 0) };
}
function layerFlowHTML() {
  const L = STATE.L, B = STATE.W; const c = (n) => `<b>${fmt(n)}</b>`;
  const col = (cls, name, tip, items) => `<div class="mf-col ${cls}" data-tip="${tip}"><div class="mf-h"><i class="ld l-${cls}"></i>${name}</div>${items.map(([t, n, sub]) => `<a class="mf-it" href="#/layers/${t}"><span class="mf-t">${esc(t.split('.').pop())}</span><span class="mf-n">${c(n)}${sub ? `<small>${sub}</small>` : ''}</span></a>`).join('')}</div>`;
  const arrow = `<div class="mf-ar" aria-hidden="true">${ic('arrow')}</div>`;
  return `<div class="mflow">
    <div class="mf-col src" data-tip="Sources"><div class="mf-h"><i class="ld l-src"></i>Sources</div>${SOURCES.map(s => `<div class="mf-src" data-tip="${s.tip}"><span class="mf-t">${esc(s.sys)}</span><small>${esc(s.fmt)} · ${esc(s.cad)}</small></div>`).join('')}</div>${arrow}
    ${col('bronze', 'Bronze · raw', 'Bronze layer', [['bronze.hr_employees_cdc', B.hr.length, 'append-only'], ['bronze.dir_accounts', B.dir.length, 'append-only'], ['bronze.app_access_events', B.logs.length, 'by event_date'], ['bronze.ent_drops', B.ent.length, '2 snapshots']])}${arrow}
    ${col('silver', 'Silver · cleaned', 'Silver layer', [['silver.stg_employee_changes', L.S.stg_employee_changes.length], ['silver.stg_accounts', L.S.stg_accounts.length], ['silver.stg_access_events', L.S.stg_access_events.length, 'incremental'], ['silver.stg_entitlements', L.S.stg_entitlements.length]])}${arrow}
    ${col('gold', 'Gold · star schema', 'Gold layer', [['gold.dim_identity', L.G.dim_identity.length, 'SCD2'], ['gold.dim_account', L.G.dim_account.length], ['gold.fct_access_event', L.G.fct_access_event.length, 'incremental'], ['gold.fct_entitlement', L.G.fct_entitlement.length]])}${arrow}
    ${col('serve', 'Serving', 'Serving layer', [['gold.mart_access_daily', L.G.mart_access_daily.length], ['gold.mart_access_hygiene', L.G.mart_access_hygiene.length]])}
  </div>
  <div class="mf-q"><a href="#/quality" data-tip="Quarantine">${ic('hold')}<span><b>${fmt(L.Q.length)}</b> rows held in quarantine.rows · never reach gold</span></a></div>`;
}
RENDER.overview = () => {
  const r = lastRun(), s = runsStats(), L = STATE.L; const pub = r.tasks.publish_dashboard.end;
  const hist = STATE.runs.slice(-15); const mx = Math.max(...hist.map(x => x.end - secOf(RUN_START)));
  const bars = hist.map(x => { const d = x.end - secOf(RUN_START); const cls = x.kind === 'lab' ? 'lab' : x.note ? 'note' : ''; return `<a class="hb ${cls}" href="#/dag/${encodeURIComponent(x.run_id)}" data-tipt="${esc((x.note || 'Normal run') + ' · ' + dur(d) + ' · ' + money(x.cost) + ' · ' + x.quarantined + ' quarantined')}" data-tiph="${esc(x.run_id)}" aria-label="${x.kind === 'lab' ? 'lab' : x.date.slice(8)}: run ${esc(x.run_id)}, ${dur(d)}"><i style="height:${Math.max(6, pct(d, mx))}%"></i><span>${x.kind === 'lab' ? 'lab' : x.date.slice(8)}</span></a>`; }).join('');
  const h = L.G.mart_access_hygiene;
  return `<div class="ph"><div><p class="eyebrow">kestrel-data · prod · identity_access_nightly</p><h1>Overview</h1><p class="lede">A nightly pipeline that turns raw HR, directory, application-log and permission files into one trusted identity-access dataset, with quality gates, history and cost tracking. All data is synthetic.</p></div>
    <div class="ph-a"><a class="btn pri" href="#/lab">${ic('lab')}Run a fault scenario</a><a class="btn" href="#/sql">${ic('sql')}Query every layer</a></div></div>
  <div class="runbar" data-tip="Last run">
    <span class="rb-st">${statePill(r.state)}</span><span class="rb-id mono">${esc(r.run_id)}</span>
    <span>Finished <b>${clk(r.end)}</b></span><span>Duration <b>${dur(r.end - secOf(RUN_START))}</b></span><span>Published <b>${dur(secOf(SLA) - pub)}</b> before the 06:00 SLA</span><span class="rb-n">Next run <b>12 Dec, 02:00</b></span></div>
  <div class="kpis k6">
    ${kpi('Data freshness', `${esc(L.M.asof.slice(8))} Dec`, `events through ${esc(L.M.asof)} · on time`, { tip: 'Data freshness' })}
    ${kpi('Rows landed (last run)', fmt(r.rows.hr + r.rows.dir + r.rows.logs + r.rows.ent), `${fmt(r.rows.logs)} events · ${fmt(r.rows.dir)} accounts · ${fmt(r.rows.hr)} HR`, { tip: 'Rows landed' })}
    ${kpi('Quality tests passed', `${r.dq.pass}<small>/14</small>`, r.dq.warn ? `${r.dq.warn} warning · 0 failed` : '0 warnings · 0 failed', { tip: 'Quality tests passed' })}
    ${kpi('Rows quarantined', fmt(r.quarantined), `${fmt(s.q)} across ${STATE.runs.length} runs`, { tip: 'Rows quarantined' })}
    ${kpi('Runtime p50', dur(s.p50), 'critical path · 14 nightly runs', { tip: 'Runtime p50' })}
    ${kpi('Cost per run', money(s.cost), `≈ ${money(s.cost * 30)} / month · was $2.09`, { tip: 'Cost per run' })}
  </div>
  ${panel('Medallion layers', 'Medallion layers', layerFlowHTML(), { sub: 'Row counts are live: they change when you run a scenario in the Fault lab.' })}
  <div class="g2">
    ${panel('Run history', 'Run history', `<div class="hbars">${bars}</div><div class="hb-l"><span><i class="sw st-success"></i>Normal</span><span><i class="sw st-deferred"></i>Retry, late file or warning</span><span><i class="sw lab"></i>Lab run</span></div>`, { sub: 'Wall-clock duration of each nightly run. Select a bar to open it in DAG & runs.' })}
    ${panel('Access hygiene, from gold', 'Access hygiene', `<div class="hyg">
      <a href="#/dashboard" class="hy" data-tip="Dormant accounts"><b>${h.filter(x => x.is_dormant).length}</b><span>Dormant accounts</span></a>
      <a href="#/dashboard" class="hy" data-tip="Orphan accounts"><b>${h.filter(x => x.is_orphan).length}</b><span>Orphan accounts</span></a>
      <a href="#/dashboard" class="hy bad" data-tip="Leavers with access"><b>${h.filter(x => x.is_leaver_with_access).length}</b><span>Leavers still enabled</span></a>
      <a href="#/dashboard" class="hy" data-tip="MFA gaps"><b>${h.filter(x => x.mfa_missing).length}</b><span>Enabled without MFA</span></a></div>
      <p class="note">These are the numbers the access team acts on each morning. They only change after the quality gate passes.</p>`, { sub: 'The business output of the pipeline.' })}
  </div>
  <div class="tour">${[['lab', 'Fault lab', 'Inject a late file, a schema change or duplicate keys and watch the pipeline detect, quarantine and recover.'], ['dag', 'DAG & runs', 'Task graph, run grid, Gantt timeline, logs, retries and the SQL behind every task.'], ['lineage', 'Lineage', 'Follow any dashboard number back to the source column it came from.'], ['sql', 'SQL workbench', 'DuckDB in your browser rebuilds every layer from bronze with the real SQL.']].map(([v, t, d]) => `<a class="tc" href="#/${v}" data-tip="Tour: ${t}">${ic(VIEWS.flatMap(g => g[1]).find(x => x[0] === v)[2])}<b>${t}</b><span>${d}</span></a>`).join('')}</div>`;
};
// ----- DAG & runs -----
RENDER.dag = (arg) => {
  const runs = STATE.runs; const run = runs.find(r => r.run_id === arg) || (STATE.sel.run && runs.find(r => r.run_id === STATE.sel.run)) || lastRun();
  STATE.sel.run = run.run_id; const task = STATE.sel.task && TASK[STATE.sel.task] ? STATE.sel.task : 'fct_access_event'; STATE.sel.task = task;
  return `<div class="ph"><div><p class="eyebrow">Orchestration</p><h1>DAG & runs</h1><p class="lede">${TASKS.length} tasks, one nightly schedule. Select any task in the graph, the grid or the timeline to see its logs, attempts and SQL.</p></div>
    <div class="ph-a"><label class="sel" data-tip="Run selector"><span>Run</span><select id="runSel" aria-label="Select run">${runs.slice().reverse().map(r => `<option value="${esc(r.run_id)}"${r.run_id === run.run_id ? ' selected' : ''}>${esc(r.run_id)}${r.note ? ' · ' + esc(r.note) : ''}</option>`).join('')}</select></label><a class="btn pri" href="#/lab">${ic('play')}Trigger a run</a></div></div>
  <div class="runbar" data-tip="Selected run"><span>${statePill(run.state)}</span><span class="mono">${esc(run.run_id)}</span><span>Logical date <b>${esc(run.logical_date)}</b></span><span>Duration <b>${dur(run.end - secOf(RUN_START))}</b></span><span>Task time <b>${dur(run.sec)}</b></span><span>Cost <b>${money(run.cost)}</b></span><span>Quarantined <b>${run.quarantined}</b></span>${run.note ? `<span class="rb-n">${esc(run.note)}</span>` : ''}</div>
  ${panel('Task graph', 'Task graph', `<div class="dagwrap" id="dagwrap">${dagSVG(run, { sel: task })}</div>${legendHTML()}`, { sub: 'Edges show dependencies. A task starts as soon as everything it depends on has succeeded.' })}
  <div class="g2 g2-wide">
    ${panel('Run timeline', 'Run timeline', `<div id="gantt">${ganttHTML(run, { sel: task })}</div>`, { sub: 'Each bar is a task. Hatched parts are waits, retries or holds.' })}
    <div id="taskPane">${taskPaneHTML(run, task)}</div>
  </div>
  ${panel('Run grid', 'Run grid', runGridHTML(runs, run.run_id, task), { sub: 'Rows are tasks, columns are the last runs. Select a cell to open that attempt.' })}`;
};
function taskPaneHTML(run, id) {
  const t = TASK[id], ti = run.tasks[id]; const tab = STATE.sel.tab || 'logs';
  const att = []; let n = 1; ti.segs.forEach(g => { if (g.st === 'failed') att.push([n++, 'failed', g.s, g.e]); });
  att.push([n, ti.state, ti.segs.filter(g => g.st === 'running').slice(-1)[0].s, ti.end]);
  return panel(t.title, 'Task details', `<div class="tmeta"><span>${layerChip(t.layer)}</span><span class="mono">${esc(t.id)}</span>${statePill(ti.state)}<span>Tries <b>${ti.tries}</b></span><span>Start <b>${clk(ti.start)}</b></span><span>Duration <b>${dur(ti.end - ti.start)}</b></span></div>
    <p class="plain">${esc(t.plain)}</p>
    <div class="tabs" role="tablist" aria-label="Task detail tabs">${[['logs', 'Logs'], ['sql', 'SQL'], ['att', 'Attempts']].map(([k, l]) => `<button role="tab" id="tt-${k}" aria-controls="tp-${k}" aria-selected="${tab === k}" class="tab${tab === k ? ' on' : ''}" data-tab="${k}" type="button">${l}</button>`).join('')}</div>
    <div role="tabpanel" id="tp-${tab}" aria-labelledby="tt-${tab}">${tab === 'logs' ? logsHTML(taskLogs(run, id)) : tab === 'sql' ? sqlBlock(t.sql, t.id + '.sql') + (t.alt ? sqlBlock(t.alt, 'Incremental MERGE variant') : '') + (EXEC_ORDER.includes(id) ? `<a class="btn sm" href="#/sql" data-presettask="${id}">${ic('sql')}Run this model in the SQL workbench</a>` : '') :
      `<div class="tw"><table class="tbl"><thead><tr><th scope="col">Try</th><th scope="col">Result</th><th scope="col">Started</th><th scope="col">Ended</th><th scope="col">Duration</th></tr></thead><tbody>${att.map(([k, st, s, e]) => `<tr><td>${k}</td><td>${statePill(st)}</td><td class="mono">${clk(s)}</td><td class="mono">${clk(e)}</td><td>${dur(e - s)}</td></tr>`).join('')}</tbody></table></div><p class="note">Retry policy: 3 tries, exponential back-off from 30 s, then the run fails and pages on-call. ${ti.segs.some(g => g.st === 'deferred') ? 'This sensor ran in reschedule mode: between checks it released its worker.' : ''}</p>`}</div>`, { hid: 'h-taskpane', cls: 'taskpane' });
}
RENDER.dag_after = () => {
  const main = $('#view');
  const pickTask = id => { STATE.sel.task = id; const run = STATE.runs.find(r => r.run_id === STATE.sel.run); $('#taskPane').innerHTML = taskPaneHTML(run, id); $$('.nd', main).forEach(n => n.classList.toggle('sel', n.dataset.task === id)); $$('.gr', main).forEach(n => n.classList.toggle('sel', n.dataset.task === id)); $$('.cell', main).forEach(c => c.classList.toggle('sel', c.dataset.task === id && c.dataset.run === STATE.sel.run)); tipify($('#taskPane')); };
  main.addEventListener('click', e => {
    const n = e.target.closest('.nd,.gr'); if (n) { pickTask(n.dataset.task); if (innerWidth < 900) $('#taskPane').scrollIntoView({ behavior: 'smooth' }); return; }
    const c = e.target.closest('.cell,.rg-h'); if (c) { if (c.dataset.task) STATE.sel.task = c.dataset.task; if (c.dataset.run === STATE.sel.run) { pickTask(STATE.sel.task); return; } go('dag/' + encodeURIComponent(c.dataset.run)); return; }
    const tb = e.target.closest('[data-tab]'); if (tb) { STATE.sel.tab = tb.dataset.tab; pickTask(STATE.sel.task); $('#tt-' + tb.dataset.tab)?.focus(); return; }
  });
  main.addEventListener('keydown', e => { const n = e.target.closest('.nd'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickTask(n.dataset.task); } });
  $('#runSel').addEventListener('change', e => go('dag/' + encodeURIComponent(e.target.value)));
};
