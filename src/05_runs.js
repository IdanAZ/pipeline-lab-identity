/* ---------- scheduler, run history, lab runs (fault injection) ---------- */
const COST_PER_SEC = 0.0011;            // modelled: 4 vCPU warehouse slot, USD per task-second
const UNOPT = { ingest_app_logs: 2.2, stg_access_events: 4.4, fct_access_event: 7.6, mart_access_daily: 5.1, stg_employee_changes: 1.6, dim_identity: 1.3, ingest_dir_accounts: 3.8 }; // unoptimised multipliers (see Performance)
const SLA = '06:00:00', RUN_START = '02:00:00';
const FAULTS = {
  late_file: { name: 'Late file', short: 'Paylane entitlement file lands 47 minutes late', icon: 'clock', desc: 'The Paylane Payments entitlement export misses its 02:30 window. The sensor keeps waiting without holding a worker, the rest of the DAG carries on, and the dashboard is published only when the file arrives.' },
  schema_change: { name: 'Schema change', short: 'Directory export renames a column and changes a type', icon: 'schema', desc: 'The directory team ships export v3 overnight: last_logon is renamed to last_logon_at, mfa_enabled becomes Y/N text, and a new department_code column appears. The data contract catches it before any table is touched.' },
  dup_keys: { name: 'Duplicate keys', short: 'HR system replays 40 changes, 8 with conflicting values', icon: 'dup', desc: 'After a failover the HR system re-sends 40 change events from last week. 32 are exact copies, 8 reuse the same sequence number with a different department. Logs also re-deliver 37 events.' }
};
const secOf = t => { const [h, m, s] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const clk = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}`;
function jit(id, salt, base) { let h = 2166136261; for (const c of id + salt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return Math.round(base * (0.9 + ((h >>> 0) % 1000) / 1000 * 0.22)); }
// generic scheduler: tasks start when deps finish; hooks may add waits, holds and retries
function schedule(salt, hooks = {}) {
  const t0 = secOf(RUN_START), out = {}; const order = [...TASKS];
  const done = id => out[id] && out[id].end != null;
  let guard = 0;
  while (Object.keys(out).length < TASKS.length && guard++ < 100) for (const t of order) {
    if (out[t.id] || !t.deps.every(done)) continue;
    const start = Math.max(t0, ...t.deps.map(d => out[d].end)) + 2;
    let dur = jit(t.id, salt, t.dur); const ti = { start, end: null, tries: 1, state: 'success', segs: [], notes: [] };
    const h = hooks[t.id]; if (h) h(ti, start, dur); else { ti.segs.push({ s: start, e: start + dur, st: 'running' }); ti.end = start + dur; }
    out[t.id] = ti;
  }
  return out;
}
function runSummary(tasks) { let end = 0, sec = 0; for (const t of Object.values(tasks)) { end = Math.max(end, t.end); sec += t.segs.filter(s => s.st === 'running').reduce((a, s) => a + s.e - s.s, 0); } return { end, sec, cost: sec * COST_PER_SEC }; }
function unoptCost(tasks, extraSensorWait = 0) { let sec = 0; for (const [id, t] of Object.entries(tasks)) { const run = t.segs.filter(s => s.st === 'running').reduce((a, s) => a + s.e - s.s, 0); sec += run * (UNOPT[id] || 1); } return (sec + extraSensorWait) * COST_PER_SEC; }
// --- base history: 14 nightly runs (Nov 28 - Dec 11, 02:00) ---
function buildHistory(W, L) {
  const runs = [];
  const qByBatch = {}; L.Q.forEach(x => qByBatch[x.batch_id] = (qByBatch[x.batch_id] || 0) + 1);
  W.batches.forEach((bt, i) => {
    const hooks = {}; const notes = [];
    if (i === 4) hooks.ingest_app_logs = (ti, s, d) => { ti.segs.push({ s, e: s + 71, st: 'failed' }, { s: s + 71, e: s + 131, st: 'retry_wait' }, { s: s + 131, e: s + 131 + d, st: 'running' }); ti.end = s + 131 + d; ti.tries = 2; ti.notes.push('Try 1 failed: connection reset by the landing store after 71 s. Retried after 60 s back-off.'); };
    if (i === 7) hooks.sense_ent_drops = (ti, s, d) => { const land = s + 22 * 60 + 14; for (let p = s; p < land; p += 300) ti.segs.push({ s: p, e: p + 3, st: 'running' }, { s: p + 3, e: Math.min(p + 300, land), st: 'deferred' }); ti.segs.push({ s: land, e: land + 4, st: 'running' }); ti.end = land + 4; ti.notes.push('Harbor CRM drop landed 22 min late. Sensor rescheduled 5 times without holding a worker.'); };
    if (i === 10) hooks.stg_access_events = (ti, s, d) => { ti.segs.push({ s, e: s + 38, st: 'failed' }, { s: s + 38, e: s + 68, st: 'retry_wait' }, { s: s + 68, e: s + 68 + d, st: 'running' }); ti.end = s + 68 + d; ti.tries = 2; ti.notes.push('Try 1: worker lost (spot instance reclaimed). Retried after 30 s, succeeded.'); };
    const tasks = schedule(bt.b, hooks); const sm = runSummary(tasks);
    const dq = { pass: 14, warn: i === 7 || i === 12 ? 1 : 0, fail: 0 }; dq.pass -= dq.warn;
    runs.push({ run_id: runIdOf(bt.d), logical_date: bt.d, kind: 'scheduled', date: addDays(bt.d, 1), state: 'success', tasks, end: sm.end, sec: sm.sec, cost: sm.cost, rows: bt.n, quarantined: qByBatch[bt.b] || 0, dq, faults: [], batch: bt.b,
      note: i === 4 ? 'Retry on ingest_app_logs' : i === 7 ? 'Late CRM drop (22 min), SLA met' : i === 10 ? 'Retry on stg_access_events' : i === 12 ? 'Volume warning (weekend)' : '' });
  });
  return runs;
}
// --- lab run: tonight's batch (data 2026-12-11) with optional faults ---
function buildLab(faults) {
  const F = new Set(faults);
  const W = generateWorld(); const L0 = buildLayers(W); const cats = W.cat;
  const bt = W.ctx.dayBatch(LAB_DAY); const b = bt.b; const info = { faults: [...F], b };
  const replayFile = 'peoplecore/cdc/20261211_replay.jsonl.gz';
  // tonight's real business change: three new payment-release grants in Paylane
  const fin = W.ctx.accts.filter(a => a.status === 'enabled' && a._emp && a._emp.department === 'Treasury' && a.account_type === 'user').slice(0, 3);
  fin.forEach(a => bt.entRows.push({ app_id: 'pay', username: a.username, entitlement: 'Payment_Releaser', granted_at: LAB_DAY, snapshot_date: LAB_DAY, _batch_id: b, _source_file: 'drops/pay/entitlements_20261211.csv', _ingested_at: bt.ing.ent }));
  info.newGrants = fin.map(a => a.username);
  // dup_keys: HR replay + duplicate log delivery
  if (F.has('dup_keys')) {
    const recent = W.hr.filter(x => x._batch_id >= 'b20261203' && x._batch_id <= 'b20261210');
    const pickRows = recent.slice(-40); const depts = Object.keys(DEPTS); const conf = [];
    pickRows.forEach((x, k) => { const y = { ...x, _batch_id: b, _source_file: replayFile, _ingested_at: bt.ing.hr }; if (k % 5 === 2) { const nd = depts[(depts.indexOf(x.department) + 3) % depts.length]; y.department = nd; conf.push({ lsn: x.lsn, employee_id: x.employee_id, was: x.department, sent: nd, updated_at: x.updated_at, name: x.first_name + ' ' + x.last_name }); } W.hr.push(y); });
    info.dup = { replayed: pickRows.length, conflicts: conf.length, exact: pickRows.length - conf.length, conf };
    const prev = W.logs.filter(x => x._batch_id === 'b20261210' && x.event_ts).slice(0, 37).map(x => ({ ...x, _batch_id: b, _ingested_at: bt.ing.logs, _source_file: `applogs/event_date=${LAB_DAY}/part-0001-redelivery.jsonl.gz` }));
    bt.logRows.push(...prev); info.dup.logDup = prev.length;
  }
  // schema_change: v3 header
  if (F.has('schema_change')) {
    const raw = bt.dirRows.map(r => ({ account_id: r.account_id, username: r.username, employee_id: r.employee_id, account_type: r.account_type, status: r.status, mfa_enabled: r.mfa_enabled ? 'Y' : 'N', created_at: r.created_at, last_logon_at: r.last_logon, modified_at: r.modified_at, department_code: r.employee_id ? 'D' + (100 + (parseInt(r.employee_id.slice(1)) % 37)) : '' }));
    const W1 = { ...W, dir: W.dir, logs: [...W.logs, ...bt.logRows], ent: W.ent.filter(x => x.snapshot_date < LAB_DAY).concat(bt.entRows) };
    const Lheld = buildLayers(W1); const held = Lheld.Q.filter(q => q.batch_id === b && q.reason === 'orphan_fk_account' && q.source_model === 'gold.fct_access_event').length;
    info.schema = { rows: raw.length, sample: raw.slice(0, 3), falseDormant: bt.dirRows.filter(r => r.status === 'enabled' && r.last_logon).length, heldEvents: held, newHires: bt.dirRows.filter(r => r.created_at.startsWith(LAB_DAY)).length };
    bt.dirRows.forEach(r => { r._schema_version = 'v3'; r._source_file = bt.files.dir.replace('.csv', '_v3.csv'); });
  }
  // late file: Paylane drop lands 02:47:12
  const LATE = secOf('02:47:12');
  if (F.has('late_file')) {
    const ing = '2026-12-12 02:47:40'; bt.entRows.forEach(r => { if (r.app_id === 'pay') r._ingested_at = ing; });
    const prevPay = W.ent.filter(x => x.app_id === 'pay' && x.snapshot_date === LAST_BASE_DAY).map(x => x.username.toLowerCase() + x.entitlement), nowPay = bt.entRows.filter(x => x.app_id === 'pay').map(x => x.username.toLowerCase() + x.entitlement);
    const a = new Set(prevPay), c = new Set(nowPay); info.late = { stale: [...a].filter(x => !c.has(x)).length + [...c].filter(x => !a.has(x)).length, payRows: nowPay.length, land: LATE };
  }
  W.dir.push(...bt.dirRows); W.logs.push(...bt.logRows); W.ent = W.ent.filter(x => x.snapshot_date > '2026-12-09').concat(bt.entRows);
  W.batches.push({ d: LAB_DAY, b, n: { hr: W.hr.filter(x => x._batch_id === b).length, dir: bt.dirRows.length, logs: bt.logRows.length, ent: bt.entRows.length }, files: bt.files, lab: true });
  const L = buildLayers(W);
  if (F.has('dup_keys')) { // impact had the duplicates gone through: events attributed to the wrong department
    const accs = {}; L.G.dim_account.forEach(a => { if (a.employee_id) (accs[a.employee_id] = accs[a.employee_id] || []).push(a.account_id); });
    let wrong = 0; info.dup.conf.forEach(c => { const ids = new Set(accs[c.employee_id] || []); wrong += L.G.fct_access_event.filter(f => ids.has(f.account_id) && f.event_ts >= c.updated_at).length; }); info.dup.wrongEvents = wrong;
  }
  // schedule with fault hooks
  const hooks = {}; const appr = { at: null };
  if (F.has('late_file')) hooks.sense_ent_drops = (ti, s) => { for (let p = s; p < LATE; p += 300) ti.segs.push({ s: p, e: p + 3, st: 'running' }, { s: p + 3, e: Math.min(p + 300, LATE + 168), st: 'deferred' }); const p2 = s + Math.ceil((LATE - s) / 300) * 300; ti.segs = ti.segs.filter(x => x.s < p2); ti.segs[ti.segs.length - 1].e = p2; ti.segs.push({ s: p2, e: p2 + 4, st: 'running' }); ti.end = p2 + 4; ti.pokes = Math.ceil((LATE - s) / 300) + 1; };
  if (F.has('schema_change')) hooks.ingest_dir_accounts = (ti, s, d) => { const hold = s + 9, ok = hold + 6 * 60 + 20; ti.segs.push({ s, e: hold, st: 'running' }, { s: hold, e: ok, st: 'held' }, { s: ok, e: ok + d, st: 'running' }); ti.end = ok + d; ti.hold = hold; ti.approve = ok; appr.at = ok; };
  if (F.has('dup_keys')) hooks.stg_employee_changes = (ti, s, d) => { d = Math.round(d * 1.25); ti.segs.push({ s, e: s + d, st: 'running' }); ti.end = s + d; };
  const tasks = schedule('lab' + [...F].sort().join(','), hooks); const sm = runSummary(tasks);
  const sensorWait = F.has('late_file') ? (tasks.sense_ent_drops.end - tasks.sense_ent_drops.start) : 0;
  const unopt = unoptCost(tasks, sensorWait);
  const d = (k, a = L, z = L0) => a.G[k].length - z.G[k].length;
  const qNew = L.Q.filter(x => x.batch_id === b);
  const qReasons = {}; qNew.forEach(x => qReasons[x.reason] = (qReasons[x.reason] || 0) + 1);
  const n = W.batches[W.batches.length - 1].n;
  const res = { W, L, L0, info, tasks, sm, unopt, appr,
    rowsLanded: n.hr + n.dir + n.logs + n.ent,
    landed: n, newEvents: d('fct_access_event'), newVersions: d('dim_identity'), quarantined: qNew.length + (F.has('schema_change') ? 0 : 0), qReasons, qNew,
    dupDropped: (L.M.dropped.logs - L0.M.dropped.logs) + (F.has('dup_keys') ? info.dup.exact : 0),
    published: tasks.publish_dashboard.end, slaMargin: secOf(SLA) - tasks.publish_dashboard.end,
    dqPass: 14 - (F.has('late_file') ? 1 : 0), dqWarn: F.has('late_file') ? 1 : 0 };
  res.run = { run_id: 'lab__2026-12-12T02:00__' + (STATE.labN + 1), logical_date: LAB_DAY, kind: 'lab', date: '2026-12-12', state: 'success', tasks, end: sm.end, sec: sm.sec, cost: sm.cost, rows: n, quarantined: qNew.length, dq: { pass: res.dqPass, warn: res.dqWarn, fail: 0 }, faults: [...F], batch: b, note: F.size ? 'Lab: ' + [...F].map(f => FAULTS[f].name).join(' + ') : 'Lab: clean run' };
  return res;
}
