/* ---------- DAG graph, gantt, run grid, task logs ---------- */
const NODE_W = 166, NODE_H = 50, COL_W = 186, ROW_H = 74;
const nodeXY = t => ({ x: 20 + t.col * COL_W, y: 18 + t.row * ROW_H });
function taskStateAt(ti, at) { // state of a task instance at sim second `at` (null = final)
  if (!ti) return 'queued'; if (at == null) return ti.state;
  if (at < ti.start) return 'queued'; if (at >= ti.end) return ti.state;
  const s = ti.segs.find(g => at >= g.s && at < g.e); return s ? s.st : 'running';
}
function dagSVG(run, opt = {}) {
  const at = opt.at, sel = opt.sel;
  const W = 20 + 7 * COL_W + NODE_W + 20, H = 18 + 4 * ROW_H + NODE_H + 18;
  let edges = '', nodes = '';
  TASKS.forEach(t => t.deps.forEach(d => {
    const a = TASK[d], pa = nodeXY(a), pb = nodeXY(t); let path;
    if (a.col === t.col) { const x = pa.x + NODE_W - 18; path = `M${x} ${pa.y + NODE_H} C ${x} ${pa.y + NODE_H + 14}, ${x} ${pb.y - 14}, ${x} ${pb.y}`; }
    else { const x1 = pa.x + NODE_W, y1 = pa.y + NODE_H / 2, x2 = pb.x, y2 = pb.y + NODE_H / 2, mx = (x1 + x2) / 2; path = `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`; }
    const sa = taskStateAt(run && run.tasks[d], at); const live = sa === 'success' ? 'done' : '';
    edges += `<path class="e ${live}" d="${path}" data-from="${d}" data-to="${t.id}"/>`;
  }));
  TASKS.forEach(t => {
    const p = nodeXY(t), ti = run && run.tasks[t.id], st = taskStateAt(ti, at);
    const d = ti && (at == null || at >= ti.end) ? dur(ti.end - ti.start) : ti && at >= ti.start ? dur(at - ti.start) : '';
    const tries = ti && ti.tries > 1 && (at == null || at >= ti.end) ? ` · ${ti.tries} tries` : '';
    nodes += `<g class="nd st-${st} l-${t.layer}${sel === t.id ? ' sel' : ''}" data-task="${t.id}" transform="translate(${p.x},${p.y})" tabindex="0" role="button" aria-label="${esc(t.label)} ${esc((ST_NAME[st] || st).replace(' (rescheduled)', ''))}${d ? ' · ' + d : ''}${tries}" data-tipt="${esc(t.plain)}" data-tiph="${esc(t.title)}">
      <rect class="bx" width="${NODE_W}" height="${NODE_H}" rx="7"/><rect class="lb" width="4" height="${NODE_H - 14}" x="0" y="7" rx="2"/>
      <text class="nm" x="13" y="20">${esc(t.label)}</text>
      <circle class="dot" cx="17" cy="35" r="3.6"/><text class="mt" x="26" y="38.5">${esc((ST_NAME[st] || st).replace(' (rescheduled)', ''))}${d ? ' · ' + d : ''}${tries}</text>
    </g>`;
  });
  const lanes = [['Sources', 0, 'Sensor'], ['Ingest', 1, 'Bronze'], ['Clean', 2, 'Silver'], ['Model', 3, 'Gold dims'], ['Model', 4, 'Gold facts'], ['Gate', 5, 'Quality'], ['Serve', 6, 'Marts'], ['Serve', 7, 'Publish']];
  const lane = lanes.map(([a, c, b]) => `<text class="lane" x="${20 + c * COL_W}" y="10">${esc(b.toUpperCase())}</text>`).join('');
  return `<svg class="dag" viewBox="0 -6 ${W} ${H + 6}" role="group" aria-label="Pipeline DAG with ${TASKS.length} tasks">${lane}<g class="edges">${edges}</g>${nodes}</svg>`;
}
const LEGEND = ['success', 'running', 'deferred', 'held', 'retry_wait', 'failed', 'queued'];
const legendHTML = () => `<div class="legend" data-tip="Task states">${LEGEND.map(s => `<span><i class="sw st-${s}"></i>${esc(ST_NAME[s])}</span>`).join('')}</div>`;
function ganttHTML(run, opt = {}) {
  const at = opt.at; const t0 = secOf(RUN_START); const end = Math.max(...Object.values(run.tasks).map(t => t.end)); const span = Math.max(end - t0, 300);
  const ticks = []; const step = [60, 120, 300, 600, 900, 1800].find(x => span / x <= 6) || 3600; for (let s = 0; s <= span; s += step) ticks.push(s);
  const rows = TASKS.map(t => {
    const ti = run.tasks[t.id]; const segs = ti.segs.map(g => { if (at != null && g.s > at) return ''; const e = at != null ? Math.min(g.e, at) : g.e; return `<i class="sg st-${g.st}" style="left:${pct(g.s - t0, span)}%;width:${Math.max(pct(e - g.s, span), 0.35)}%"></i>`; }).join('');
    const st = taskStateAt(ti, at);
    return `<div class="gr${opt.sel === t.id ? ' sel' : ''}" data-task="${t.id}"><div class="gn"><i class="ld l-${t.layer}"></i><span>${esc(t.label)}</span></div><div class="gt" role="img" aria-label="${esc(t.label)} ${esc(ST_NAME[st])}">${segs}</div><div class="gd">${at != null && at < ti.start ? '' : dur((at != null ? Math.min(at, ti.end) : ti.end) - ti.start)}</div></div>`;
  }).join('');
  const nowLine = at != null ? `<i class="now" style="left:${pct(Math.min(at, end) - t0, span)}%"></i>` : '';
  return `<div class="gantt"><div class="gax"><div></div><div class="gtk">${ticks.map(s => `<span style="left:${pct(s, span)}%">${clk(t0 + s).slice(0, 5)}</span>`).join('')}${nowLine}</div><div></div></div>${rows}</div>`;
}
function runGridHTML(runs, selRun, selTask) {
  const cols = runs.slice(-16);
  const head = cols.map(r => `<th scope="col" class="${r.run_id === selRun ? 'on' : ''}"><button class="rg-h" data-run="${esc(r.run_id)}" data-tipt="${esc((r.note || 'Normal run') + ' · ' + dur(r.end - secOf(RUN_START)) + ' · ' + money(r.cost))}" data-tiph="${esc(r.run_id)}">${r.kind === 'lab' ? 'LAB' : r.date.slice(8)}<small>${r.kind === 'lab' ? r.run_id.split('__').pop() : r.date.slice(5, 7) === '11' ? 'Nov' : 'Dec'}</small><span class="sr"> · select run ${esc(r.run_id)}</span></button></th>`).join('');
  const body = TASKS.map(t => `<tr><th scope="row"><i class="ld l-${t.layer}"></i>${esc(t.label)}</th>${cols.map(r => { const ti = r.tasks[t.id]; const st = ti.tries > 1 ? 'retried' : ti.segs.some(s => s.st === 'deferred') ? 'deferred' : ti.segs.some(s => s.st === 'held') ? 'held' : ti.state; return `<td><button class="cell st-${st}${r.run_id === selRun && t.id === selTask ? ' sel' : ''}" data-run="${esc(r.run_id)}" data-task="${t.id}" aria-label="${esc(t.label)} in ${esc(r.run_id)}: ${esc(st)}"></button></td>`; }).join('')}</tr>`).join('');
  return `<div class="tw rgrid" tabindex="0" role="region" aria-label="Run grid, scrollable"><table><thead><tr><th scope="col">Task</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function batchStats(B, L, b) {
  const lg = B.logs.filter(x => x._batch_id === b); const ids = new Set(); let dup = 0, nul = 0; const prior = new Set(B.logs.filter(x => x._batch_id < b).map(x => x.event_id));
  lg.forEach(x => { if (x.event_ts == null) { nul++; return; } if (ids.has(x.event_id) || prior.has(x.event_id)) dup++; else ids.add(x.event_id); });
  const q = L.Q.filter(x => x.batch_id === b); const qr = {}; q.forEach(x => qr[x.reason] = (qr[x.reason] || 0) + 1);
  return { logs: lg.length, dup, nul, qr, hr: B.hr.filter(x => x._batch_id === b).length, dir: B.dir.filter(x => x._batch_id === b).length, ent: B.ent.filter(x => x._batch_id === b).length };
}
function taskLogs(run, id) {
  const t = TASK[id], ti = run.tasks[id]; const lab = run.kind === 'lab' ? (STATE.labs[run.run_id] || LAB.R) : null;
  const B = lab ? lab.W : STATE.W, L = lab ? lab.L : STATE.L; const bs = batchStats(B, L, run.batch); const lines = []; const F = new Set(run.faults || []);
  const L_ = (s, lvl, m) => lines.push([clk(s), lvl, m]);
  const d = run.logical_date, dd = d.replace(/-/g, '');
  L_(ti.start, 'INFO', `Task ${id} started · run ${run.run_id} · try 1 of 3 · worker wk-${(id.length * 7) % 5 + 1}`);
  ti.segs.forEach((g, k) => { if (g.st === 'failed') L_(g.e, 'ERROR', id === 'ingest_app_logs' ? 'ConnectionResetError: landing store closed the connection (read 412 MB of 640 MB)' : 'WorkerLostError: worker wk-3 stopped responding (spot instance reclaimed)'); if (g.st === 'retry_wait') L_(g.s, 'WARN', `Marking task UP_FOR_RETRY · retry in ${g.e - g.s}s (exponential back-off)`); if (g.st === 'running' && k > 0 && ti.segs[k - 1].st === 'retry_wait') L_(g.s, 'INFO', `Try 2 of 3 started`); });
  const end = ti.end;
  switch (id) {
    case 'sense_ent_drops': {
      const late = ti.segs.filter(g => g.st === 'deferred'); const app = F.has('late_file') ? 'pay' : 'crm';
      if (!late.length) L_(ti.start + 1, 'INFO', `Found 3/3 files: drops/{erp,pay,crm}/entitlements_${dd}.csv`);
      else { ti.segs.filter(g => g.st === 'running').slice(0, -1).forEach(g => L_(g.s + 1, 'INFO', `Poke: 2/3 files present · missing drops/${app}/entitlements_${dd}.csv · rescheduling in 300s (worker released)`)); if (F.has('late_file')) L_(secOf('02:30:00'), 'WARN', 'Freshness WARN: ent_drops/pay past expected arrival 02:30 · alert sent to #data-oncall (error threshold 05:00)'); L_(end - 3, 'INFO', `Poke: 3/3 files present · drops/${app}/entitlements_${dd}.csv landed ${F.has('late_file') ? '02:47:12' : 'late'}`); }
      break; }
    case 'seed_app_catalog': L_(end - 1, 'INFO', `Loaded 8 rows into bronze.app_catalog (unchanged since 2026-10-02, checksum match)`); break;
    case 'ingest_hr_cdc': L_(ti.start + 3, 'INFO', `Reading landing://peoplecore/cdc/${dd}.jsonl.gz`); if (F.has('dup_keys')) L_(ti.start + 6, 'INFO', 'Also found peoplecore/cdc/20261211_replay.jsonl.gz (40 events, LSN range from earlier batches) · new file name, loading to bronze as-is'); L_(end - 2, 'INFO', `Appended ${bs.hr} rows to bronze.hr_employees_cdc · batch ${run.batch} · LSN high-water mark advanced`); break;
    case 'ingest_dir_accounts': {
      L_(ti.start + 2, 'INFO', `Incremental extract: modified_at > last watermark · ${bs.dir} changed accounts`);
      if (ti.hold) { L_(ti.hold - 2, 'ERROR', 'Contract directory.accounts v2 violated: missing required column last_logon; unexpected columns last_logon_at, department_code; mfa_enabled type BOOLEAN expected, got VARCHAR (Y/N)'); L_(ti.hold, 'WARN', `Batch ${run.batch} HELD in quarantine.batches (${bs.dir} rows) · nothing written to bronze.dir_accounts · downstream waiting`); L_(ti.approve - 1, 'INFO', 'Mapping approved by data owner → contract v3 registered (alias last_logon_at→last_logon, cast Y/N→BOOLEAN, department_code optional)'); L_(ti.approve + 2, 'INFO', `Replaying held batch through mapping v3`); }
      else L_(ti.start + 5, 'INFO', 'Contract directory.accounts v2: 9/9 columns, types match');
      L_(end - 2, 'INFO', `Appended ${bs.dir} rows to bronze.dir_accounts · extract watermark → ${d} 23:59:59`); break; }
    case 'ingest_app_logs': L_(ti.start + 4, 'INFO', `Listing landing://applogs/event_date=${d}/ · ${F.has('dup_keys') ? 2 : 1} files`); L_(ti.start + 9, 'INFO', `Compacting 96 small objects → 1 file (target 256 MB)`); L_(end - 2, 'INFO', `Appended ${bs.logs} rows to bronze.app_access_events partition event_date=${d}`); break;
    case 'ingest_ent_drops': L_(end - 2, 'INFO', `Appended ${bs.ent} rows to bronze.ent_drops (3 files)`); break;
    case 'stg_employee_changes': { const c = (bs.qr.conflicting_duplicate || 0); L_(ti.start + 3, 'INFO', `Ranking ${fmt(B.hr.length)} CDC rows by LSN arrival`); if (F.has('dup_keys')) { L_(ti.start + 8, 'WARN', `unique_lsn: 40 LSNs seen twice · 32 identical (dropped) · ${c} with different payload (quarantined)`); }
      if (bs.qr.invalid_email) L_(ti.start + 10, 'WARN', `valid_email: ${bs.qr.invalid_email} row quarantined`); L_(end - 1, 'INFO', `silver.stg_employee_changes = ${fmt(L.S.stg_employee_changes.length)} rows`); break; }
    case 'stg_accounts': L_(end - 1, 'INFO', `silver.stg_accounts = ${fmt(L.S.stg_accounts.length)} rows (latest per account_id) · unique_account_id PASS`); break;
    case 'stg_access_events': L_(ti.start + 2, 'INFO', `Watermark ops.watermarks[stg_access_events] → processing batches > previous`); L_(ti.start + 6, 'INFO', `Dropped ${bs.dup} duplicate deliveries (unique_event_id)`); if (bs.nul) L_(ti.start + 7, 'WARN', `not_null_event_ts: ${bs.nul} rows quarantined`); L_(end - 1, 'INFO', `Inserted ${fmt(bs.logs - bs.dup - bs.nul)} rows into silver.stg_access_events`); break;
    case 'stg_entitlements': L_(end - 1, 'INFO', `silver.stg_entitlements = ${fmt(L.S.stg_entitlements.length)} rows (snapshot ${d})`); break;
    case 'dim_identity': L_(end - 1, 'INFO', `gold.dim_identity rebuilt from CDC log · ${fmt(L.G.dim_identity.length)} versions · ${fmt(L.G.dim_identity.filter(v => v.is_current).length)} current`); break;
    case 'dim_account': L_(end - 1, 'INFO', `gold.dim_account = ${fmt(L.G.dim_account.length)} rows · ${L.G.dim_account.filter(a => a.is_orphan).length} orphans flagged`); break;
    case 'fct_access_event': L_(ti.start + 3, 'INFO', `Incremental window: event_date >= max - 2 days · broadcast join on dim_account (${L.G.dim_account.length} rows)`); if (bs.qr.orphan_fk_account) L_(ti.start + 30, 'WARN', `relationships_account: ${bs.qr.orphan_fk_account} events from unknown accounts quarantined`); L_(end - 1, 'INFO', `Merged rows into gold.fct_access_event · total ${fmt(L.G.fct_access_event.length)}`); break;
    case 'fct_entitlement': L_(end - 1, 'INFO', `gold.fct_entitlement = ${fmt(L.G.fct_entitlement.length)} rows`); break;
    case 'dq_gold_checks': L_(end - 2, 'INFO', `14 tests · ${run.dq.pass} pass · ${run.dq.warn} warn · 0 fail · gate OPEN`); break;
    case 'mart_access_daily': L_(end - 1, 'INFO', `Recomputed last 3 days · gold.mart_access_daily = ${fmt(L.G.mart_access_daily.length)} rows`); break;
    case 'mart_access_hygiene': L_(end - 1, 'INFO', `gold.mart_access_hygiene = ${fmt(L.G.mart_access_hygiene.length)} accounts`); break;
    case 'publish_dashboard': L_(end - 1, 'INFO', `Published identity-access-analytics · ${dur(secOf(SLA) - end)} before SLA 06:00`); break;
  }
  ti.notes.forEach(n => L_(end, 'NOTE', n));
  L_(end, 'INFO', `Task ${id} finished: ${ST_NAME[ti.state]} in ${dur(end - ti.start)}`);
  return lines.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
}
const logsHTML = lines => `<div class="logs" tabindex="0" role="log" aria-label="Task log">${lines.map(([t, l, m]) => `<div class="ll ${l.toLowerCase()}"><span class="lt">${t}</span><span class="lv">${l}</span><span class="lm">${esc(m)}</span></div>`).join('')}</div>`;
const sqlBlock = (sql, label) => `<div class="sqlb"><div class="sqlb-h"><span>${esc(label || 'SQL')}</span><button class="btn xs ghost" data-copy="1" type="button">${ic('copy')}Copy</button></div><pre tabindex="0" aria-label="${esc(label || 'SQL')}"><code>${hl(sql)}</code></pre></div>`;
