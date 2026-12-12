/* ---------- the pipeline engine: bronze -> silver -> gold, mirrors the SQL in 03_sql.js ---------- */
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
const HR_PAY = ['employee_id', 'first_name', 'last_name', 'email', 'department', 'job_title', 'manager_id', 'location', 'employment_status', 'hire_date', 'term_date', 'updated_at'];
const hrHash = x => HR_PAY.map(k => x[k] == null ? '\u2205' : String(x[k])).join('|');
const cmpArr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const trimL = s => s == null ? null : String(s).trim().toLowerCase();
function buildLayers(B) {
  const Q = []; // quarantine rows
  const q = (model, key, reason, test, batch, payload) => Q.push({ source_model: model, record_key: key, reason, dq_test: test, batch_id: batch, payload: JSON.stringify(payload) });
  const S = {}, G = {}, M = { dropped: {} };
  // stg_employee_changes
  const byLsn = new Map(); B.hr.forEach((x, i) => { const k = x.lsn; if (!byLsn.has(k)) byLsn.set(k, []); byLsn.get(k).push({ x, i }); });
  const emp = []; let exactDup = 0, conflicts = 0;
  for (const [lsn, arr] of byLsn) {
    arr.sort((a, b) => cmpArr(a.x._ingested_at, b.x._ingested_at) || cmpArr(a.x._batch_id, b.x._batch_id) || a.i - b.i);
    const first = arr[0].x, h0 = hrHash(first);
    for (let j = 1; j < arr.length; j++) { const y = arr[j].x; if (hrHash(y) === h0) exactDup++; else { conflicts++; q('silver.stg_employee_changes', 'lsn=' + lsn, 'conflicting_duplicate', 'unique_lsn', y._batch_id, y); } }
    const email = trimL(first.email);
    if (first.employee_id == null) { q('silver.stg_employee_changes', 'lsn=' + lsn, 'null_key', 'not_null_employee_id', first._batch_id, first); continue; }
    if (!EMAIL_RE.test(email)) { q('silver.stg_employee_changes', 'lsn=' + lsn, 'invalid_email', 'valid_email', first._batch_id, first); continue; }
    emp.push({ ...first, email, first_name: first.first_name.trim(), last_name: first.last_name.trim(), department: first.department.trim() });
  }
  M.dropped.hr = exactDup; M.conflicts = conflicts; S.stg_employee_changes = emp;
  // dim_identity (SCD2)
  const byEmp = {}; emp.forEach(e => (byEmp[e.employee_id] = byEmp[e.employee_id] || []).push(e));
  const ver = [];
  Object.values(byEmp).forEach(list => {
    list.sort((a, b) => cmpArr(a.updated_at, b.updated_at) || a.lsn - b.lsn);
    let prev = null; const vs = [];
    list.forEach(e => { const h = [e.department, e.job_title, e.manager_id || '', e.employment_status].join('|'); if (prev === null || prev !== h) vs.push(e); prev = h; });
    vs.forEach((e, k) => ver.push({ employee_id: e.employee_id, full_name: e.first_name + ' ' + e.last_name, email: e.email, department: e.department, job_title: e.job_title, manager_id: e.manager_id, employment_status: e.employment_status, valid_from: e.updated_at, valid_to: k < vs.length - 1 ? vs[k + 1].updated_at : '9999-12-31 00:00:00', is_current: k === vs.length - 1, _lsn: e.lsn }));
  });
  ver.sort((a, b) => cmpArr(a.employee_id, b.employee_id) || cmpArr(a.valid_from, b.valid_from) || a._lsn - b._lsn);
  ver.forEach((v, i) => v.identity_sk = i + 1); G.dim_identity = ver;
  const idVers = {}; ver.forEach(v => (idVers[v.employee_id] = idVers[v.employee_id] || []).push(v));
  const curId = {}; ver.forEach(v => { if (v.is_current) curId[v.employee_id] = v; });
  // stg_accounts (latest by modified_at)
  const accBest = {};
  B.dir.forEach(a => { const p = accBest[a.account_id]; if (!p || a.modified_at > p.modified_at || (a.modified_at === p.modified_at && a._batch_id > p._batch_id)) accBest[a.account_id] = a; });
  S.stg_accounts = Object.values(accBest).map(a => ({ account_id: a.account_id, username: trimL(a.username), employee_id: a.employee_id == null || String(a.employee_id).trim() === '' ? null : String(a.employee_id).trim(), account_type: a.account_type, status: a.status, mfa_enabled: a.mfa_enabled, created_at: a.created_at, last_logon: a.last_logon, modified_at: a.modified_at, _batch_id: a._batch_id }));
  M.dropped.dir = B.dir.length - S.stg_accounts.length;
  // dim_account
  S.stg_accounts.sort((a, b) => cmpArr(a.account_id, b.account_id));
  G.dim_account = S.stg_accounts.map((a, i) => ({ account_sk: i + 1, account_id: a.account_id, username: a.username, employee_id: a.employee_id, account_type: a.account_type, status: a.status, mfa_enabled: a.mfa_enabled, created_at: a.created_at, last_logon: a.last_logon, is_orphan: (a.account_type === 'user' || a.account_type === 'admin') && (a.employee_id == null || !idVers[a.employee_id]) }));
  const accByUser = {}; G.dim_account.forEach(a => accByUser[a.username] = a);
  // stg_access_events
  const seen = new Set(), ev = []; let evDup = 0;
  const logs = B.logs.map((x, i) => ({ x, i })).sort((a, b) => cmpArr(a.x._ingested_at, b.x._ingested_at) || cmpArr(a.x._batch_id, b.x._batch_id) || a.i - b.i);
  logs.forEach(({ x }) => {
    if (x.event_ts == null) { q('silver.stg_access_events', x.event_id, 'missing_timestamp', 'not_null_event_ts', x._batch_id, x); return; }
    if (seen.has(x.event_id)) { evDup++; return; } seen.add(x.event_id);
    ev.push({ event_id: x.event_id, event_ts: x.event_ts, event_date: x.event_ts.slice(0, 10), username: trimL(x.username), app_id: x.app_id, action: x.action, result: x.result, src_ip: x.src_ip, _batch_id: x._batch_id });
  });
  M.dropped.logs = evDup; S.stg_access_events = ev;
  // fct_access_event (point-in-time identity)
  const fct = [];
  ev.forEach(e => {
    const a = accByUser[e.username]; if (!a) { q('gold.fct_access_event', e.event_id, 'orphan_fk_account', 'relationships_account', e._batch_id, e); return; }
    let sk = null; const vs = a.employee_id && idVers[a.employee_id]; if (vs) for (const v of vs) if (e.event_ts >= v.valid_from && e.event_ts < v.valid_to) { sk = v.identity_sk; break; }
    fct.push({ event_id: e.event_id, event_date: e.event_date, event_ts: e.event_ts, account_id: a.account_id, identity_sk: sk, app_id: e.app_id, action: e.action, result: e.result });
  });
  G.fct_access_event = fct;
  // stg_entitlements (latest snapshot per app, distinct)
  const maxSnap = {}; B.ent.forEach(x => { if (!maxSnap[x.app_id] || x.snapshot_date > maxSnap[x.app_id]) maxSnap[x.app_id] = x.snapshot_date; });
  const entSeen = new Set(), stgEnt = [];
  B.ent.forEach(x => { if (x.snapshot_date !== maxSnap[x.app_id]) return; const u = trimL(x.username); const k = [x.app_id, u, x.entitlement, x.granted_at, x.snapshot_date].join('|'); if (entSeen.has(k)) return; entSeen.add(k); stgEnt.push({ app_id: x.app_id, username: u, entitlement: x.entitlement, granted_at: x.granted_at, snapshot_date: x.snapshot_date, _batch_id: x._batch_id }); });
  S.stg_entitlements = stgEnt;
  G.fct_entitlement = [];
  stgEnt.forEach(s => { const a = accByUser[s.username]; if (!a) { q('gold.fct_entitlement', s.app_id + ':' + s.username + ':' + s.entitlement, 'orphan_fk_account', 'relationships_account', s._batch_id, s); return; } G.fct_entitlement.push({ snapshot_date: s.snapshot_date, app_id: s.app_id, account_id: a.account_id, entitlement: s.entitlement, granted_at: s.granted_at }); });
  // dim_application, dim_date
  G.dim_application = B.cat.map(a => ({ app_id: a.app_id, app_name: a.app_name, owner_team: a.owner_team, criticality: a.criticality, hosts_pii: a.hosts_pii }));
  G.dim_date = []; for (let d = '2026-11-01'; d < '2027-01-01'; d = addDays(d, 1)) { const t = new Date(d + 'T00:00:00Z'); G.dim_date.push({ date_key: d, day_of_week: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][t.getUTCDay()], is_weekend: t.getUTCDay() === 5 || t.getUTCDay() === 6, month: d.slice(0, 7) }); }
  // marts
  const asof = fct.reduce((m, f) => f.event_date > m ? f.event_date : m, '1900-01-01'); M.asof = asof;
  const daily = {}; fct.forEach(f => { const k = f.event_date + '|' + f.app_id; const o = daily[k] || (daily[k] = { event_date: f.event_date, app_id: f.app_id, events: 0, logins: 0, failed_logins: 0, _acc: new Set() }); o.events++; if (f.action === 'login') { o.logins++; if (f.result === 'fail') o.failed_logins++; } o._acc.add(f.account_id); });
  G.mart_access_daily = Object.values(daily).map(o => ({ event_date: o.event_date, app_id: o.app_id, events: o.events, logins: o.logins, failed_logins: o.failed_logins, active_accounts: o._acc.size })).sort((a, b) => cmpArr(a.event_date, b.event_date) || cmpArr(a.app_id, b.app_id));
  const entN = {}; G.fct_entitlement.forEach(f => entN[f.account_id] = (entN[f.account_id] || 0) + 1);
  const cut = addDays(asof, -30);
  G.mart_access_hygiene = G.dim_account.map(a => { const i = a.employee_id ? curId[a.employee_id] : null; const ll = a.last_logon ? a.last_logon.slice(0, 10) : null; return { account_id: a.account_id, username: a.username, account_type: a.account_type, employee_id: a.employee_id, department: i ? i.department : null, employment_status: i ? i.employment_status : null, entitlements: entN[a.account_id] || 0, last_logon: a.last_logon, days_since_logon: ll ? dayDiff(ll, asof) : null, is_dormant: a.status === 'enabled' && (ll == null || ll < cut), is_orphan: a.is_orphan, is_leaver_with_access: a.status === 'enabled' && !!i && i.employment_status === 'terminated', mfa_missing: a.status === 'enabled' && (a.account_type === 'user' || a.account_type === 'admin') && !a.mfa_enabled }; });
  return { S, G, Q, M };
}
function layerCounts(L) { const o = {}; for (const [k, v] of Object.entries(L.S)) o['silver.' + k] = v.length; for (const [k, v] of Object.entries(L.G)) o['gold.' + k] = v.length; o['quarantine.rows'] = L.Q.length; return o; }
