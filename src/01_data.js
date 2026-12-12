/* ---------- synthetic source systems (deterministic) ---------- */
const ASOF = '2026-12-11';
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const pad = (n, w = 2) => String(n).padStart(w, '0');
function addDays(d, n) { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function dayDiff(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
function tsAt(d, secs) { secs = Math.max(0, Math.min(86399, Math.floor(secs))); return `${d} ${pad(Math.floor(secs / 3600))}:${pad(Math.floor(secs / 60) % 60)}:${pad(secs % 60)}`; }
const FIRST = ['Maya', 'Daniel', 'Noa', 'Ethan', 'Lior', 'Ava', 'Omer', 'Yael', 'Liam', 'Tamar', 'Noah', 'Shira', 'Adam', 'Mia', 'Eitan', 'Roni', 'Amit', 'Leah', 'Itay', 'Hila', 'Gal', 'Nadia', 'Jonah', 'Sofia', 'Ben', 'Dana', 'Oren', 'Clara', 'Ari', 'Inbal', 'Lucas', 'Talia', 'Erez', 'Nina', 'Asaf', 'Keren', 'Theo', 'Mara', 'Yoni', 'Iris', 'Tom', 'Elena', 'Raz', 'Hanna', 'Ido', 'Lena', 'Uri', 'Sara', 'Nir', 'Rachel'];
const LAST = ['Levin', 'Carter', 'Halevi', 'Brooks', 'Mizrahi', 'Novak', 'Peretz', 'Harper', 'Shapiro', 'Reyes', 'Friedman', 'Okafor', 'Katz', 'Lindqvist', 'Amar', 'Duarte', 'Golan', 'Becker', 'Ziv', 'Moreau', 'Segal', 'Tanaka', 'Barak', 'Kowalski', 'Ohana', 'Grant', 'Weiss', 'Silva', 'Dahan', 'Larsen', 'Avraham', 'Bishop', 'Ronen', 'Costa', 'Sasson', 'Fischer', 'Erel', 'Marsh', 'Tal', 'Ivanova'];
const DEPTS = { Finance: ['Financial Analyst', 'Accountant', 'Controller', 'AP Specialist'], Engineering: ['Software Engineer', 'Data Engineer', 'SRE', 'Engineering Manager'], Operations: ['Dispatcher', 'Fleet Coordinator', 'Ops Analyst', 'Shift Lead'], Sales: ['Account Executive', 'Sales Manager', 'SDR'], 'Customer Care': ['Support Agent', 'Care Team Lead'], IT: ['IT Administrator', 'Service Desk Analyst', 'Identity Engineer'], HR: ['HR Partner', 'Recruiter', 'Payroll Specialist'], Legal: ['Counsel', 'Paralegal'], Treasury: ['Treasury Analyst', 'Cash Manager'], Warehouse: ['Warehouse Supervisor', 'Inventory Planner', 'Picker'] };
const DEPT_W = { Finance: 50, Engineering: 80, Operations: 90, Sales: 55, 'Customer Care': 60, IT: 30, HR: 22, Legal: 12, Treasury: 16, Warehouse: 65 };
const LOCS = ['Haifa HQ', 'Ashdod Port', 'Tel Aviv', 'Rotterdam', 'Remote'];
const APPS = [
  { app_id: 'erp', app_name: 'Stratum ERP', owner_team: 'Finance Systems', criticality: 'high', hosts_pii: true },
  { app_id: 'pay', app_name: 'Paylane Payments', owner_team: 'Treasury', criticality: 'critical', hosts_pii: true },
  { app_id: 'crm', app_name: 'Harbor CRM', owner_team: 'Sales Ops', criticality: 'high', hosts_pii: true },
  { app_id: 'wms', app_name: 'Dockside WMS', owner_team: 'Operations IT', criticality: 'high', hosts_pii: false },
  { app_id: 'bi', app_name: 'Lens BI', owner_team: 'Data Platform', criticality: 'medium', hosts_pii: true },
  { app_id: 'git', app_name: 'Forge Git', owner_team: 'Engineering', criticality: 'high', hosts_pii: false },
  { app_id: 'vpn', app_name: 'Gateway VPN', owner_team: 'Network', criticality: 'critical', hosts_pii: false },
  { app_id: 'tkt', app_name: 'Ticketdesk', owner_team: 'IT', criticality: 'medium', hosts_pii: false }];
const DEPT_APPS = { Finance: ['erp', 'bi', 'pay', 'tkt'], Engineering: ['git', 'vpn', 'bi', 'tkt'], Operations: ['wms', 'erp', 'tkt'], Sales: ['crm', 'bi', 'tkt'], 'Customer Care': ['crm', 'tkt'], IT: ['tkt', 'vpn', 'git', 'bi'], HR: ['erp', 'tkt', 'bi'], Legal: ['crm', 'tkt'], Treasury: ['pay', 'erp', 'bi'], Warehouse: ['wms', 'tkt'] };
const ENTS = { erp: ['AP_Clerk', 'GL_Viewer', 'PO_Approver', 'Vendor_Master', 'HR_Payroll_Read'], pay: ['Payment_Initiator', 'Payment_Releaser', 'Beneficiary_Admin', 'Viewer'], crm: ['Sales_Rep', 'Case_Agent', 'Export_Contacts', 'CRM_Admin'] };
const FIRST_DAY = '2026-11-27', LAST_BASE_DAY = '2026-12-10', LAB_DAY = '2026-12-11';
const DAYS = []; for (let d = FIRST_DAY; d <= LAST_BASE_DAY; d = addDays(d, 1)) DAYS.push(d);
const batchOf = d => 'b' + d.replace(/-/g, '');
const runIdOf = d => 'scheduled__' + addDays(d, 1) + 'T02:00';
const ingestTs = (d, task) => tsAt(addDays(d, 1), 7200 + ({ hr: 31, dir: 44, logs: 52, ent: 66, cat: 12 }[task] || 30));

function generateWorld() {
  const r = rng(20261211);
  const W = { hr: [], dir: [], logs: [], ent: [], cat: APPS.map(a => ({ ...a })), files: [] };
  // ----- employees (initial state 2026-11-01) -----
  const emps = []; let lsn = 100000; const used = {};
  const deptList = []; Object.entries(DEPT_W).forEach(([d, w]) => { for (let i = 0; i < w; i++) deptList.push(d); });
  const mkEmp = (i, hire) => {
    const fn = pick(r, FIRST), ln = pick(r, LAST), dept = pick(r, deptList);
    let un = (fn[0] + ln).toLowerCase().replace(/[^a-z]/g, ''); if (used[un]) { used[un]++; un += used[un]; } else used[un] = 1;
    return { employee_id: 'E' + (10000 + i), first_name: fn, last_name: ln, email: un + '@kestrelfreight.example', username: un, department: dept, job_title: pick(r, DEPTS[dept]), manager_id: null, location: pick(r, LOCS), employment_status: 'active', hire_date: hire, term_date: null };
  };
  for (let i = 1; i <= 470; i++) { const yr = 2014 + Math.floor(r() * 12); emps.push(mkEmp(i, `${Math.min(yr, 2026)}-${pad(1 + Math.floor(r() * 10))}-${pad(1 + Math.floor(r() * 27))}`)); }
  const mgrs = {}; emps.forEach(e => { (mgrs[e.department] = mgrs[e.department] || []).length < 3 && mgrs[e.department].push(e.employee_id); });
  emps.forEach(e => { const m = mgrs[e.department].filter(x => x !== e.employee_id); e.manager_id = m.length ? pick(r, m) : null; });
  emps.filter(() => r() < 0.02).forEach(e => e.employment_status = 'leave');
  const hrRow = (e, op, ts, batch, ing, file) => ({ lsn: ++lsn, op, employee_id: e.employee_id, first_name: e.first_name, last_name: e.last_name, email: e.email, department: e.department, job_title: e.job_title, manager_id: e.manager_id, location: e.location, employment_status: e.employment_status, hire_date: e.hire_date, term_date: e.term_date, updated_at: ts, _batch_id: batch, _source_file: file, _ingested_at: ing });
  const bfBatch = 'b20261126-backfill', bfIng = '2026-11-27 01:12:40', bfFile = 'peoplecore/cdc/backfill_20261101_20261126.jsonl.gz';
  emps.forEach(e => W.hr.push(hrRow(e, 'I', '2026-11-01 00:00:00', bfBatch, bfIng, bfFile)));
  let nextId = 471; const changeDay = (d, batch, ing, file, n) => {
    for (let k = 0; k < n; k++) {
      const ts = tsAt(d, 8 * 3600 + r() * 10 * 3600); const kind = r();
      if (kind < 0.16) { const e = mkEmp(nextId++, d); const m = mgrs[e.department]; e.manager_id = pick(r, m); emps.push(e); W.hr.push(hrRow(e, 'I', ts, batch, ing, file)); continue; }
      const e = pick(r, emps.filter(x => x.employment_status !== 'terminated')); 
      if (kind < 0.34) { e.employment_status = 'terminated'; e.term_date = d; }
      else if (kind < 0.52) { const nd = pick(r, Object.keys(DEPTS)); e.department = nd; e.job_title = pick(r, DEPTS[nd]); e.manager_id = pick(r, mgrs[nd]); }
      else if (kind < 0.70) { e.job_title = pick(r, DEPTS[e.department]); }
      else if (kind < 0.80) { e.manager_id = pick(r, mgrs[e.department].filter(x => x !== e.employee_id)) || e.manager_id; }
      else if (kind < 0.90) { e.location = pick(r, LOCS); }
      else { e.employment_status = e.employment_status === 'leave' ? 'active' : 'leave'; }
      W.hr.push(hrRow(e, 'U', ts, batch, ing, file));
    }
  };
  for (let d = '2026-11-02'; d <= '2026-11-26'; d = addDays(d, 1)) changeDay(d, bfBatch, bfIng, bfFile, 3 + Math.floor(r() * 4));
  // ----- directory accounts -----
  const accts = []; let acn = 0;
  const mkAcct = (o) => { acn++; return { account_id: 'A' + (50000 + acn), mfa_enabled: r() < 0.93, status: 'enabled', last_logon: null, ...o }; };
  emps.filter(e => e.hire_date <= '2026-11-26').forEach(e => {
    accts.push(mkAcct({ username: e.username, employee_id: e.employee_id, account_type: 'user', created_at: (e.hire_date < '2026-01-01' ? '2025-12-01' : e.hire_date) + ' 09:00:00', _emp: e }));
    if ((e.department === 'IT' && r() < 0.6) || (e.department === 'Engineering' && r() < 0.18)) accts.push(mkAcct({ username: 'adm-' + e.username, employee_id: e.employee_id, account_type: 'admin', created_at: '2026-02-10 10:00:00', mfa_enabled: r() < 0.97, _emp: e }));
  });
  ['etl-loader', 'backup-agent', 'erp-batch', 'pay-gateway', 'crm-sync', 'wms-edi', 'bi-refresh', 'git-runner', 'vpn-radius', 'tkt-mailer', 'hr-feed', 'scanner', 'print-spool', 'cert-renew', 'monitoring', 'sso-bridge', 'archiver', 'report-bot', 'fax-relay', 'edi-ftp', 'legacy-sync', 'audit-export'].forEach(n => accts.push(mkAcct({ username: 'svc-' + n, employee_id: null, account_type: 'service', created_at: '2024-05-01 00:00:00', mfa_enabled: false })));
  for (let i = 0; i < 11; i++) { const fn = pick(r, FIRST), ln = pick(r, LAST); accts.push(mkAcct({ username: ('x' + fn[0] + ln + i).toLowerCase(), employee_id: i < 5 ? null : 'E0' + (9100 + i), account_type: 'user', created_at: '2025-08-15 09:00:00', _orph: 1 })); }
  // logon profile per account
  accts.forEach(a => {
    const dormant = a._orph ? r() < 0.6 : r() < 0.055;
    a._dormant = dormant; a._active = !dormant;
    a.last_logon = dormant ? (r() < 0.25 ? null : tsAt(addDays('2026-11-26', -(31 + Math.floor(r() * 140))), 3e4 + r() * 3e4)) : tsAt(addDays('2026-11-26', -Math.floor(r() * 6)), 3e4 + r() * 3e4);
    a.modified_at = a.last_logon && a.last_logon > a.created_at ? a.last_logon : a.created_at;
    if (a._emp && a._emp.employment_status === 'terminated') { if (r() < 0.75) { a.status = 'disabled'; a._active = false; } }
  });
  const dirRow = (a, batch, ing, file) => ({ account_id: a.account_id, username: a.username, employee_id: a.employee_id, account_type: a.account_type, status: a.status, mfa_enabled: a.mfa_enabled, created_at: a.created_at, last_logon: a.last_logon, modified_at: a.modified_at, _batch_id: batch, _source_file: file, _ingested_at: ing, _schema_version: 'v2' });
  accts.forEach(a => W.dir.push(dirRow(a, 'b20261126-backfill', '2026-11-27 01:14:05', 'directory/export/full_20261126.csv')));
  // ----- per-day batches -----
  let evn = 0; const dupPool = [];
  const W2 = { emps, accts, mgrs, r, changeDay, hrRow, dirRow, mkAcct, nextIdRef: () => nextId };
  const dayBatch = (d, opts = {}) => {
    const b = batchOf(d), dd = d.replace(/-/g, '');
    const hrFile = `peoplecore/cdc/${dd}.jsonl.gz`, dirFile = `directory/export/incr_${dd}.csv`, logFile = `applogs/event_date=${d}/part-0000.jsonl.gz`;
    const hrIng = ingestTs(d, 'hr'), dirIng = ingestTs(d, 'dir'), logIng = ingestTs(d, 'logs'), entIng = ingestTs(d, 'ent');
    const hr0 = W.hr.length; changeDay(d, b, hrIng, hrFile, 4 + Math.floor(r() * 7));
    // dirty: a few malformed emails / casing
    for (let i = hr0; i < W.hr.length; i++) { const x = W.hr[i]; if (r() < 0.07) x.email = '  ' + x.email.toUpperCase() + ' '; }
    if (opts.badEmail) { const x = W.hr[W.hr.length - 1]; x.email = x.email.replace('@kestrelfreight.example', '@kestrelfreight'); }
    // directory: new hires get accounts, leavers get disabled (mostly), logons refresh
    const changed = new Set();
    emps.forEach(e => { if (e.hire_date === d && !accts.find(a => a._emp === e)) { const a = mkAcct({ username: e.username, employee_id: e.employee_id, account_type: 'user', created_at: d + ' 15:00:00', _emp: e }); a._active = true; a._dormant = false; a.last_logon = null; a.modified_at = a.created_at; accts.push(a); changed.add(a); } });
    accts.forEach(a => { if (a._emp && a._emp.employment_status === 'terminated' && a._emp.term_date === d && a.status === 'enabled' && r() < 0.8) { a.status = 'disabled'; a._active = false; a.modified_at = tsAt(d, 64000 + r() * 8000); changed.add(a); } });
    const active = accts.filter(a => a._active && a.status === 'enabled');
    active.forEach(a => { if (r() < 0.22) { a.last_logon = tsAt(d, 3e4 + r() * 3e4); a.modified_at = a.last_logon; changed.add(a); } });
    const dirRows = [...changed].map(a => dirRow(a, b, dirIng, dirFile));
    // app logs
    const logRows = []; const nEv = 520 + Math.floor(r() * 160);
    for (let i = 0; i < nEv; i++) {
      const a = pick(r, active); const apps = a.account_type === 'service' ? [pick(r, APPS).app_id] : DEPT_APPS[a._emp ? a._emp.department : 'IT'] || ['tkt'];
      const x = r(); const action = a.account_type === 'admin' && x < 0.3 ? 'admin' : x < 0.6 ? 'login' : x < 0.86 ? 'read' : 'write';
      const ev = { event_id: 'ev' + dd + '-' + pad((++evn).toString(36), 5), event_ts: tsAt(d, 6 * 3600 + r() * 15 * 3600), username: a.username, app_id: pick(r, apps), action, result: action === 'login' && r() < 0.06 ? 'fail' : 'success', src_ip: `10.${20 + Math.floor(r() * 8)}.${Math.floor(r() * 255)}.${1 + Math.floor(r() * 250)}`, event_date: d, _batch_id: b, _source_file: logFile, _ingested_at: logIng };
      logRows.push(ev);
    }
    const nDup = 3 + Math.floor(r() * 6); for (let i = 0; i < nDup; i++) logRows.push({ ...pick(r, logRows) });
    const nNull = Math.floor(r() * 3); for (let i = 0; i < nNull; i++) { const ev = { ...pick(r, logRows), event_id: 'ev' + dd + '-n' + i, event_ts: null }; logRows.push(ev); }
    const nUnk = 1 + Math.floor(r() * 3); for (let i = 0; i < nUnk; i++) logRows.push({ ...pick(r, logRows), event_id: 'ev' + dd + '-u' + i, username: pick(r, ['svc-legacy-scan', 'tmp_contractor7', 'test.user']), app_id: pick(r, ['vpn', 'git', 'erp']), action: 'login' });
    // entitlement drops (full snapshot per app)
    const entRows = [];
    for (const app of ['erp', 'pay', 'crm']) {
      const ents = ENTS[app];
      accts.filter(a => a.status === 'enabled' && a._emp && (DEPT_APPS[a._emp.department] || []).includes(app) || (a._orph && app === 'erp')).forEach(a => {
        const h = (parseInt(a.account_id.slice(1)) * 7 + app.length) % 97; const n = 1 + (h % 3 === 0 ? 1 : 0);
        for (let k = 0; k < n; k++) entRows.push({ app_id: app, username: a.username.toUpperCase().slice(0, 1) + a.username.slice(1), entitlement: ents[(h + k * 3) % ents.length], granted_at: a.created_at.slice(0, 10), snapshot_date: d, _batch_id: b, _source_file: `drops/${app}/entitlements_${dd}.csv`, _ingested_at: entIng });
      });
      if (app === 'erp') entRows.push({ app_id: 'erp', username: 'old.consultant', entitlement: 'Vendor_Master', granted_at: '2024-03-02', snapshot_date: d, _batch_id: b, _source_file: `drops/erp/entitlements_${dd}.csv`, _ingested_at: entIng });
    }
    return { d, b, hrRows: W.hr.slice(hr0), dirRows, logRows, entRows, files: { hr: hrFile, dir: dirFile, logs: logFile }, ing: { hr: hrIng, dir: dirIng, logs: logIng, ent: entIng } };
  };
  W.batches = [];
  DAYS.forEach((d, i) => {
    const bt = dayBatch(d, { badEmail: i === 3 || i === 8 || i === 11 });
    W.dir.push(...bt.dirRows); W.logs.push(...bt.logRows);
    W.batches.push({ d, b: bt.b, n: { hr: bt.hrRows.length, dir: bt.dirRows.length, logs: bt.logRows.length, ent: bt.entRows.length }, files: bt.files });
    if (i >= DAYS.length - 2) W.ent.push(...bt.entRows);
  });
  W.ctx = { ...W2, dayBatch };
  return W;
}
