/* ---------- explanatory tooltips: every KPI, panel and component ---------- */
const TIPS = {
  'Demo clock': 'The demo is frozen at Friday 11 December 2026, 14:00. Nightly runs happen at 02:00; the Fault lab simulates tonight\u2019s run (12 Dec, 02:00).',
  'Environment': 'The workspace and environment this console points at. Everything here is a synthetic copy of a production pipeline.',
  'Last run': 'The most recent run of the nightly DAG: its state, when it finished, how long it took and how much time was left before the 06:00 dashboard deadline.',
  'Selected run': 'Summary of the run chosen above: logical date (the day of data it loaded), wall-clock duration, total task time, modelled cost and rows quarantined.',
  'Data freshness': 'The newest day of data that has passed every quality test and is live on the dashboard. “On time” means it was published before 06:00.',
  'Rows landed': 'Rows written to the bronze layer by the run: HR change events, directory account changes, application log lines and entitlement lines. Bronze keeps them exactly as received.',
  'Quality tests passed': 'How many of the 14 data-quality tests passed. A test that catches bad rows and quarantines them still lets the run continue; only blocking tests stop the publish.',
  'Rows quarantined': 'Rows a test refused, such as a missing timestamp, a broken email or an event from an unknown account. They are kept aside with a reason and never reach gold.',
  'Runtime p50': 'The median wall-clock duration of the nightly runs, from 02:00 to the last task. Half the runs were faster, half slower. Modelled timings.',
  'Cost per run': 'Modelled compute cost of one run: total task-seconds multiplied by the warehouse price. The “was” figure is the same run before the optimisations on the Performance page.',
  'Medallion layers': 'The path data takes: raw files land in bronze unchanged, silver cleans and deduplicates them, gold models them into a star schema, and the serving marts feed the dashboard. Counts are live.',
  'Sources': 'The four upstream systems that deliver data every night, with their format and cadence.',
  'Source: HR': 'PeopleCore HR delivers a change-data-capture (CDC) feed: one row per hire, transfer, title change or leaver, each with a sequence number (LSN).',
  'Source: directory': 'The corporate directory exports only the accounts that changed since the last run, based on their modified_at timestamp.',
  'Source: app logs': 'Eight applications write sign-in and activity events. They arrive as many small JSON files that are compacted on landing.',
  'Source: CSV drops': 'Three critical applications drop a full CSV of who holds which permission every night over SFTP.',
  'Bronze layer': 'Raw, append-only tables. Each row keeps its batch id, source file and load time so any later step can be replayed.',
  'Silver layer': 'Cleaned tables: typed, trimmed, deduplicated and tested. Bad rows are quarantined here.',
  'Gold layer': 'The star schema: identity, account, application and date dimensions around two fact tables.',
  'Serving layer': 'Small marts shaped for the dashboard. They are only published after the quality gate passes.',
  'Quarantine': 'Every row refused by a test, with the model, the record key, the reason and the batch it came from.',
  'Run history': 'Wall-clock duration of each run. Taller bars took longer; orange bars had a retry, a late file or a warning but still met the SLA.',
  'Access hygiene': 'Figures from gold.mart_access_hygiene that the identity team acts on: accounts nobody uses, accounts without an owner, leavers still enabled and accounts without MFA.',
  'Dormant accounts': 'Enabled accounts with no sign-in for more than 30 days, counted from the newest night of data.',
  'Orphan accounts': 'User or admin accounts with no matching person in HR. Service accounts are expected to have no owner and are excluded.',
  'Leavers with access': 'Accounts that are still enabled although HR marks the person as terminated. The most urgent clean-up item.',
  'MFA gaps': 'Enabled user and admin accounts without multi-factor authentication.',
  'Tour: Fault lab': 'Break tonight\u2019s run on purpose and watch it recover.',
  'Tour: DAG & runs': 'The orchestration view: graph, timeline, grid, logs and SQL.',
  'Tour: Lineage': 'Trace any dashboard figure back to its source column.',
  'Tour: SQL workbench': 'Query every layer with DuckDB running in your browser.',
  'Run selector': 'Choose which run to inspect. Lab runs you create in the Fault lab appear at the top.',
  'Task graph': 'The DAG: each box is a task, each line a dependency. Colours show the state of the selected run. Select a task to see its logs, attempts and SQL.',
  'Task states': 'Colour key for task states. “Waiting (rescheduled)” is a sensor that released its worker between checks; “Held by contract” is a batch stopped by a schema check.',
  'Run timeline': 'A Gantt chart of the selected run. Bars show when each task ran; hatched parts are waiting, retry back-off or a held batch. The longest chain of bars is the critical path.',
  'Run grid': 'Every task in every recent run. Green succeeded first time, purple needed a retry, teal waited for a late file, orange was held by a contract. Select a cell to open it.',
  'Task details': 'What the selected task does, its state and timings, its log lines, its attempts and the exact SQL it runs.',
  'Table browser': 'All tables by layer with their current row counts. Select one to see its details.',
  'Table details': 'The table\u2019s grain (what one row means), key, partitioning and columns with types.',
  'Latest rows': 'A sample of the rows currently in the table. NULL is shown explicitly.',
  'Transformation SQL': 'The exact SQL the pipeline runs to build this table. The SQL workbench executes the same text.',
  'Tests defined': 'Data-quality tests in the pipeline, covering not-null, uniqueness, accepted values, referential integrity, SCD2 integrity, freshness, volume and schema contracts.',
  'Clean on last run': 'Tests that found nothing to fix on the last run. The others caught rows and handled them by dropping duplicates or quarantining.',
  'Rows in quarantine': 'All rows currently held in quarantine.rows, across every run.',
  'Blocking failures': 'Tests that failed in a way that would stop the dashboard from publishing. None did: problems were contained.',
  'Tests': 'Each test, the model it guards, what happens on failure and its result on the last run. Select SQL to run the test yourself.',
  'Quarantine per run': 'Rows quarantined in each of the recent runs.',
  'Data contracts': 'The schema each source has agreed to deliver. Additive changes are accepted automatically; renames and type changes hold the batch for approval.',
  'Drift events': 'Every schema change seen on a source and how it was handled.',
  'Incremental loads': 'How each step avoids re-reading everything: a CDC sequence number, a modified_at watermark, a batch watermark table or a short lookback window.',
  'SCD type 2': 'Slowly changing dimension type 2: when a person\u2019s department, title, manager or status changes, the old row is closed with a valid_to date and a new current row opens.',
  'Identity picker': 'Choose a person with several versions to see their history.',
  'Lineage graph': 'Tables and how data flows between them. Select a table to light up everything upstream and downstream, or pick a figure above to trace it.',
  'Column path': 'The column-level route of the chosen figure: each hop shows the column and the expression that produced it.',
  'Optimisations': 'Each change made to the pipeline and what it saved, measured on the same night\u2019s data before and after.',
  'Monthly compute': 'Cost per run times 30 nights, and the saving compared with the unoptimised pipeline.',
  'Data read per run': 'Modelled bytes scanned by all tasks in a run. Incremental loads and partition pruning cut it the most.',
  'Runtime per night': 'Duration of each nightly run over the last two weeks.',
  'Cost breakdown': 'The most expensive tasks of the last run, their share of the cost and what they cost before optimisation.',
  'Partitions': 'The bronze event table is split by event_date. Each bar is one partition; queries filtered by date only read the bars they need.',
  'Freshness badge': 'Shows which run produced the data on screen, when it was published and how many tests passed. Readers know at a glance whether to trust it.',
  'Active identities': 'People whose current SCD2 version is not terminated.',
  'Enabled accounts': 'Directory accounts with status enabled, out of all accounts in dim_account.',
  'MFA coverage': 'Share of enabled user and admin accounts with multi-factor authentication turned on.',
  'Sign-ins per day': 'Successful and failed sign-ins per day across all applications, from gold.mart_access_daily.',
  'Failed sign-in rate': 'Failed sign-ins divided by all sign-ins for each application over the last 14 days.',
  'Hygiene by department': 'Account hygiene flags counted per department, using each person\u2019s current department.',
  'Accounts needing action': 'Accounts the access team should act on first: leavers still enabled, admin accounts without MFA and orphan accounts that still hold permissions.',
  'Scenario card': 'A guided scenario. It plays by itself in about 40 seconds; you can pause, step, change speed or restart.',
  'Try it yourself': 'Combine any faults and run tonight\u2019s batch through the same pipeline logic. The result updates the whole console.',
  'Scenario controls': 'Play or pause, jump to the next step, change speed, restart or leave the scenario. The clock is simulated time tonight.',
  'Pipeline pane': 'The live run: tasks start, wait, get held or finish as the simulated clock moves. Switch between the timeline and the graph.',
  'Story pane': 'What is happening right now, why it matters and the evidence: the real rows, logs and test results from this run.',
  'New events in gold': 'Access events added to gold.fct_access_event by this run, after deduplication and integrity checks.',
  'Duplicates dropped': 'Rows that were exact repeats of data already loaded, such as re-delivered log lines or a replayed HR change. They are dropped, not quarantined.',
  'Held batch rows': 'Rows in a file stopped by a schema contract. They wait in quarantine.batches until the change is approved, then they are replayed.',
  'Published before SLA': 'Minutes between the dashboard going live and the 06:00 deadline.',
  'Saved by optimisation': 'Modelled cost of this run if it used the pipeline before optimisation (full reloads, uncompacted files, a sensor holding a worker), minus what it actually cost.',
  'Trusted dataset produced': 'The concrete output of this run: gold tables and how many rows each gained, plus the headline numbers now on the dashboard.',
  'Without vs with': 'What would have happened with a naive nightly script, next to what this pipeline did. The figures come from tonight\u2019s data.',
  'Recap timeline': 'Every step of the scenario. Select one to replay the run from that moment.',
  'Quarantined tonight': 'A sample of the rows this run refused, with the reason.',
  'DuckDB status': 'DuckDB-WASM is loaded from a CDN into your browser. It then rebuilds silver, gold and quarantine from the bronze tables using the pipeline\u2019s SQL.',
  'Schema browser': 'Every table DuckDB built, by layer, with row counts. Select one to query it.',
  'Example queries': 'Ready-made queries over every layer. Select one to load and run it.',
  'SQL editor': 'Write any DuckDB SQL. Ctrl+Enter runs it. Nothing leaves your browser.',
  'Parity check': 'Proof that the SQL is real: table row counts and business figures from the DuckDB rebuild compared with the numbers the screens show.',
  'Build log': 'Each statement DuckDB ran to rebuild the layers, in DAG order, with its duration.'
};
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
/* ---------- DAG tasks and the exact SQL each one runs (DuckDB dialect) ---------- */
const RE_EMAIL_SQL = "'[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}'";
const SQL_SETUP = `CREATE SCHEMA IF NOT EXISTS silver;
CREATE SCHEMA IF NOT EXISTS gold;
CREATE SCHEMA IF NOT EXISTS quarantine;
CREATE SCHEMA IF NOT EXISTS ops;
CREATE TABLE IF NOT EXISTS quarantine.rows (source_model VARCHAR, record_key VARCHAR, reason VARCHAR, dq_test VARCHAR, batch_id VARCHAR);
CREATE TABLE IF NOT EXISTS ops.watermarks (model VARCHAR PRIMARY KEY, last_batch_id VARCHAR);`;
const T = (o) => o;
const TASKS = [
  T({ id: 'sense_ent_drops', layer: 'ingest', kind: 'sensor', col: 0, row: 4, deps: [], dur: 4, label: 'sense_ent_drops', title: 'Wait for entitlement drops',
    plain: 'Waits for the nightly entitlement files from Stratum ERP, Paylane Payments and Harbor CRM. It checks every 5 minutes in reschedule mode, so it does not hold a worker while it waits.',
    sql: `-- Sensor (no SQL): polls landing://drops/{erp,pay,crm}/entitlements_<date>.csv
-- mode=reschedule  poke_interval=300s  timeout=03:00:00
-- freshness: warn after 02:30, error after 05:00 (dashboard SLA 06:00)` }),
  T({ id: 'seed_app_catalog', layer: 'ingest', kind: 'seed', col: 1, row: 0, deps: [], dur: 6, label: 'seed_app_catalog', title: 'Load application catalog',
    plain: 'Loads the reference list of applications, their owners and how critical they are. It changes rarely and is kept in version control.',
    sql: `-- Seed: version-controlled reference data
CREATE OR REPLACE TABLE bronze.app_catalog AS
SELECT * FROM read_csv('seeds/app_catalog.csv', header = true);` }),
  T({ id: 'ingest_hr_cdc', layer: 'bronze', kind: 'ingest', col: 1, row: 1, deps: [], dur: 38, src: 'hr', label: 'ingest_hr_cdc', title: 'Ingest HR change feed (CDC)',
    plain: 'Copies the night\u2019s change events from the PeopleCore HR system as they are. Every hire, transfer, title change and leaver arrives as one row with a sequence number (LSN).',
    sql: `-- Append-only landing: raw CDC events + ingest metadata, nothing is changed
INSERT INTO bronze.hr_employees_cdc
SELECT *, '{batch_id}' AS _batch_id, '{file}' AS _source_file, now() AS _ingested_at
FROM read_json('landing://peoplecore/cdc/{yyyymmdd}.jsonl.gz', format = 'newline_delimited')
WHERE '{file}' NOT IN (SELECT file FROM ops.ingest_manifest);  -- idempotent: a file loads once` }),
  T({ id: 'ingest_dir_accounts', layer: 'bronze', kind: 'ingest', col: 1, row: 2, deps: [], dur: 47, src: 'dir', label: 'ingest_dir_accounts', title: 'Ingest directory accounts (incremental)',
    plain: 'Pulls only the directory accounts that changed since the last run, using the modified_at watermark. Before loading, the file header is checked against the registered data contract.',
    sql: `-- Incremental extract by watermark, then contract check before landing
INSERT INTO bronze.dir_accounts
SELECT *, '{batch_id}', '{file}', now(), '{schema_version}'
FROM read_csv('landing://directory/export/incr_{yyyymmdd}.csv', header = true)
WHERE modified_at > (SELECT last_value FROM ops.extract_watermarks WHERE source = 'directory');
-- contract directory.accounts v2: 9 required columns, mfa_enabled BOOLEAN` }),
  T({ id: 'ingest_app_logs', layer: 'bronze', kind: 'ingest', col: 1, row: 3, deps: [], dur: 164, src: 'logs', label: 'ingest_app_logs', title: 'Ingest application access logs',
    plain: 'Loads yesterday\u2019s sign-in and activity events from eight applications into a date partition. Small files are compacted into a few large ones first, which makes every later step faster.',
    sql: `-- Partitioned append: one partition per event_date, files compacted to ~256 MB
INSERT INTO bronze.app_access_events
SELECT *, CAST(event_ts AS DATE) AS event_date, '{batch_id}', filename, now()
FROM read_json('landing://applogs/event_date={date}/*.jsonl.gz', filename = true);` }),
  T({ id: 'ingest_ent_drops', layer: 'bronze', kind: 'ingest', col: 1, row: 4, deps: ['sense_ent_drops'], dur: 29, src: 'ent', label: 'ingest_ent_drops', title: 'Ingest entitlement drops (CSV)',
    plain: 'Loads the full list of who has which permission in the three critical apps, as dropped by each app overnight.',
    sql: `INSERT INTO bronze.ent_drops
SELECT *, '{batch_id}', filename, now()
FROM read_csv('landing://drops/*/entitlements_{yyyymmdd}.csv', header = true, filename = true);` }),
  T({ id: 'stg_employee_changes', layer: 'silver', kind: 'model', col: 2, row: 1, deps: ['ingest_hr_cdc'], dur: 36, label: 'stg_employee_changes', title: 'Clean HR changes',
    plain: 'Cleans the HR feed: trims and lower-cases emails, drops exact repeats of the same event, and quarantines rows with a broken email or two different versions of the same event.',
    sql: `CREATE OR REPLACE VIEW silver.v_hr_ranked AS
SELECT *,
  md5(concat_ws('|', employee_id, first_name, last_name, email, department, job_title,
      coalesce(manager_id, '-'), location, employment_status, CAST(hire_date AS VARCHAR),
      coalesce(CAST(term_date AS VARCHAR), '-'), CAST(updated_at AS VARCHAR))) AS row_hash,
  row_number() OVER (PARTITION BY lsn ORDER BY _ingested_at, _batch_id) AS arrival_rank
FROM bronze.hr_employees_cdc;

CREATE OR REPLACE TABLE silver.stg_employee_changes AS
SELECT lsn, op, employee_id, trim(first_name) AS first_name, trim(last_name) AS last_name,
       lower(trim(email)) AS email, trim(department) AS department, job_title, manager_id,
       location, employment_status, hire_date, term_date, updated_at, _batch_id
FROM silver.v_hr_ranked
WHERE arrival_rank = 1                       -- first copy of each LSN wins
  AND employee_id IS NOT NULL
  AND regexp_full_match(lower(trim(email)), ${RE_EMAIL_SQL});

-- quarantine: conflicting re-sends of the same LSN, broken keys and emails
INSERT INTO quarantine.rows
SELECT 'silver.stg_employee_changes', 'lsn=' || r.lsn,
       CASE WHEN r.arrival_rank > 1 THEN 'conflicting_duplicate'
            WHEN r.employee_id IS NULL THEN 'null_key' ELSE 'invalid_email' END,
       CASE WHEN r.arrival_rank > 1 THEN 'unique_lsn'
            WHEN r.employee_id IS NULL THEN 'not_null_employee_id' ELSE 'valid_email' END,
       r._batch_id
FROM silver.v_hr_ranked r
LEFT JOIN silver.v_hr_ranked f ON f.lsn = r.lsn AND f.arrival_rank = 1
WHERE ((r.arrival_rank > 1 AND r.row_hash <> f.row_hash)
   OR (r.arrival_rank = 1 AND (r.employee_id IS NULL
       OR NOT regexp_full_match(lower(trim(r.email)), ${RE_EMAIL_SQL}))))
  AND NOT EXISTS (SELECT 1 FROM quarantine.rows q                -- idempotent on re-run
                  WHERE q.record_key = 'lsn=' || r.lsn AND q.batch_id = r._batch_id);` }),
  T({ id: 'stg_accounts', layer: 'silver', kind: 'model', col: 2, row: 2, deps: ['ingest_dir_accounts'], dur: 22, label: 'stg_accounts', title: 'Latest state per account',
    plain: 'Keeps the most recent version of every directory account and standardises usernames, so each account appears exactly once.',
    sql: `CREATE OR REPLACE TABLE silver.stg_accounts AS
SELECT account_id, lower(trim(username)) AS username, nullif(trim(employee_id), '') AS employee_id,
       account_type, status, mfa_enabled, created_at, last_logon, modified_at, _batch_id
FROM bronze.dir_accounts
QUALIFY row_number() OVER (PARTITION BY account_id ORDER BY modified_at DESC, _batch_id DESC) = 1;` }),
  T({ id: 'stg_access_events', layer: 'silver', kind: 'model', col: 2, row: 3, deps: ['ingest_app_logs'], dur: 48, label: 'stg_access_events', title: 'Deduplicate access events (incremental)',
    plain: 'Processes only the new batches since the last run (a watermark), removes events delivered twice and quarantines events without a timestamp.',
    sql: `CREATE TABLE IF NOT EXISTS silver.stg_access_events (event_id VARCHAR, event_ts TIMESTAMP, event_date DATE,
  username VARCHAR, app_id VARCHAR, action VARCHAR, result VARCHAR, src_ip VARCHAR, _batch_id VARCHAR);

INSERT INTO quarantine.rows
SELECT 'silver.stg_access_events', event_id, 'missing_timestamp', 'not_null_event_ts', _batch_id
FROM bronze.app_access_events
WHERE event_ts IS NULL
  AND _batch_id > coalesce((SELECT last_batch_id FROM ops.watermarks WHERE model = 'stg_access_events'), '');

INSERT INTO silver.stg_access_events
SELECT event_id, event_ts, CAST(event_ts AS DATE), lower(trim(username)), app_id, action, result, src_ip, _batch_id
FROM bronze.app_access_events b
WHERE b._batch_id > coalesce((SELECT last_batch_id FROM ops.watermarks WHERE model = 'stg_access_events'), '')
  AND b.event_ts IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM silver.stg_access_events s WHERE s.event_id = b.event_id)  -- already loaded
QUALIFY row_number() OVER (PARTITION BY event_id ORDER BY _ingested_at, _batch_id) = 1;     -- delivered twice

INSERT OR REPLACE INTO ops.watermarks
SELECT 'stg_access_events', max(_batch_id) FROM bronze.app_access_events;` }),
  T({ id: 'stg_entitlements', layer: 'silver', kind: 'model', col: 2, row: 4, deps: ['ingest_ent_drops'], dur: 18, label: 'stg_entitlements', title: 'Latest entitlement snapshot',
    plain: 'Takes the newest file for each application and removes repeated lines, so the permission list reflects last night exactly.',
    sql: `CREATE OR REPLACE TABLE silver.stg_entitlements AS
SELECT DISTINCT app_id, lower(trim(username)) AS username, entitlement, granted_at, snapshot_date, _batch_id
FROM bronze.ent_drops d
WHERE snapshot_date = (SELECT max(snapshot_date) FROM bronze.ent_drops x WHERE x.app_id = d.app_id);` }),
  T({ id: 'dim_application', layer: 'gold', kind: 'model', col: 3, row: 0, deps: ['seed_app_catalog'], dur: 5, label: 'dim_application', title: 'Application dimension',
    plain: 'One row per application, with its owner and criticality.',
    sql: `CREATE OR REPLACE TABLE gold.dim_application AS
SELECT app_id, app_name, owner_team, criticality, hosts_pii FROM bronze.app_catalog;` }),
  T({ id: 'dim_identity', layer: 'gold', kind: 'model', col: 3, row: 1, deps: ['stg_employee_changes'], dur: 31, label: 'dim_identity', title: 'Identity dimension (SCD type 2)',
    plain: 'Keeps the full history of every person: each change of department, title, manager or employment status opens a new version, so any event can be matched to who the person was at that moment.',
    sql: `-- SCD type 2, rebuilt from the full CDC log (replayable and idempotent)
CREATE OR REPLACE TABLE gold.dim_identity AS
WITH c AS (
  SELECT employee_id, first_name || ' ' || last_name AS full_name, email, department, job_title,
         manager_id, employment_status, updated_at, lsn,
         md5(concat_ws('|', department, job_title, coalesce(manager_id, ''), employment_status)) AS scd_hash
  FROM silver.stg_employee_changes),
ch AS (
  SELECT *, lag(scd_hash) OVER (PARTITION BY employee_id ORDER BY updated_at, lsn) AS prev_hash FROM c),
v AS (SELECT * FROM ch WHERE prev_hash IS NULL OR prev_hash <> scd_hash)   -- only real changes open a version
SELECT row_number() OVER (ORDER BY employee_id, updated_at, lsn) AS identity_sk,
       employee_id, full_name, email, department, job_title, manager_id, employment_status,
       updated_at AS valid_from,
       coalesce(lead(updated_at) OVER w, TIMESTAMP '9999-12-31 00:00:00') AS valid_to,
       lead(updated_at) OVER w IS NULL AS is_current
FROM v
WINDOW w AS (PARTITION BY employee_id ORDER BY updated_at, lsn);`,
    alt: `-- Same logic as an incremental MERGE (warehouses with MERGE support; not run here)
MERGE INTO gold.dim_identity d
USING (SELECT * FROM silver.stg_employee_changes WHERE _batch_id = '{batch_id}') s
  ON d.employee_id = s.employee_id AND d.is_current
WHEN MATCHED AND d.scd_hash <> s.scd_hash THEN
  UPDATE SET valid_to = s.updated_at, is_current = false
WHEN NOT MATCHED THEN INSERT (...) VALUES (...);
-- followed by an INSERT of the new current versions for the rows expired above` }),
  T({ id: 'dim_account', layer: 'gold', kind: 'model', col: 3, row: 2, deps: ['stg_accounts', 'dim_identity'], dur: 17, label: 'dim_account', title: 'Account dimension',
    plain: 'One row per account, linked to the person who owns it. Accounts that should have an owner but don\u2019t are flagged as orphans.',
    sql: `CREATE OR REPLACE TABLE gold.dim_account AS
SELECT row_number() OVER (ORDER BY a.account_id) AS account_sk,
       a.account_id, a.username, a.employee_id, a.account_type, a.status, a.mfa_enabled,
       a.created_at, a.last_logon,
       a.account_type IN ('user', 'admin') AND (a.employee_id IS NULL OR i.employee_id IS NULL) AS is_orphan
FROM silver.stg_accounts a
LEFT JOIN (SELECT DISTINCT employee_id FROM gold.dim_identity) i ON i.employee_id = a.employee_id;` }),
  T({ id: 'dim_date', layer: 'gold', kind: 'model', col: 4, row: 0, deps: [], dur: 3, label: 'dim_date', title: 'Date dimension',
    plain: 'A calendar table, so reports can group by day, week and weekend without date maths.',
    sql: `CREATE OR REPLACE TABLE gold.dim_date AS
SELECT CAST(d AS DATE) AS date_key, dayname(d) AS day_of_week,
       dayofweek(d) IN (5, 6) AS is_weekend,  -- Friday/Saturday weekend
       strftime(d, '%Y-%m') AS month
FROM range(DATE '2026-11-01', DATE '2027-01-01', INTERVAL 1 DAY) t(d);` }),
  T({ id: 'fct_access_event', layer: 'gold', kind: 'model', col: 4, row: 3, deps: ['stg_access_events', 'dim_account', 'dim_identity'], dur: 96, label: 'fct_access_event', title: 'Access event fact (incremental)',
    plain: 'The main fact table: one row per sign-in or action, linked to the account, the application and the version of the person at that time. Only the last 3 days are reprocessed each night.',
    sql: `CREATE TABLE IF NOT EXISTS gold.fct_access_event (event_id VARCHAR, event_date DATE, event_ts TIMESTAMP,
  account_id VARCHAR, identity_sk BIGINT, app_id VARCHAR, action VARCHAR, result VARCHAR);

-- referential integrity: events from accounts the directory does not know are held back
INSERT INTO quarantine.rows
SELECT 'gold.fct_access_event', e.event_id, 'orphan_fk_account', 'relationships_account', e._batch_id
FROM silver.stg_access_events e
WHERE NOT EXISTS (SELECT 1 FROM gold.dim_account a WHERE a.username = e.username)
  AND NOT EXISTS (SELECT 1 FROM quarantine.rows q WHERE q.record_key = e.event_id);

-- incremental: 3-day lookback for late events, anti-join keeps it idempotent
INSERT INTO gold.fct_access_event
SELECT e.event_id, e.event_date, e.event_ts, a.account_id, i.identity_sk, e.app_id, e.action, e.result
FROM silver.stg_access_events e
JOIN gold.dim_account a ON a.username = e.username
LEFT JOIN gold.dim_identity i                 -- point-in-time join to the SCD2 version
  ON i.employee_id = a.employee_id AND e.event_ts >= i.valid_from AND e.event_ts < i.valid_to
WHERE e.event_date >= (SELECT coalesce(max(event_date), DATE '1900-01-01') - INTERVAL 2 DAY FROM gold.fct_access_event)
  AND NOT EXISTS (SELECT 1 FROM gold.fct_access_event f WHERE f.event_id = e.event_id);` }),
  T({ id: 'fct_entitlement', layer: 'gold', kind: 'model', col: 4, row: 4, deps: ['stg_entitlements', 'dim_account'], dur: 24, label: 'fct_entitlement', title: 'Entitlement snapshot fact',
    plain: 'Who holds which permission in each critical app, as of last night, linked to the account dimension.',
    sql: `INSERT INTO quarantine.rows
SELECT 'gold.fct_entitlement', s.app_id || ':' || s.username || ':' || s.entitlement,
       'orphan_fk_account', 'relationships_account', s._batch_id
FROM silver.stg_entitlements s
WHERE NOT EXISTS (SELECT 1 FROM gold.dim_account a WHERE a.username = s.username)
  AND NOT EXISTS (SELECT 1 FROM quarantine.rows q
                  WHERE q.record_key = s.app_id || ':' || s.username || ':' || s.entitlement AND q.batch_id = s._batch_id);

CREATE OR REPLACE TABLE gold.fct_entitlement AS
SELECT s.snapshot_date, s.app_id, a.account_id, s.entitlement, s.granted_at
FROM silver.stg_entitlements s
JOIN gold.dim_account a ON a.username = s.username;` }),
  T({ id: 'dq_gold_checks', layer: 'check', kind: 'check', col: 5, row: 2, deps: ['dim_identity', 'dim_account', 'fct_access_event'], dur: 41, label: 'dq_gold_checks', title: 'Gold data-quality gate',
    plain: 'Runs the quality tests on the gold tables before anything is published. If a blocking test fails, the dashboard keeps showing last night\u2019s trusted data.',
    sql: `-- each test returns the failing rows; zero rows = pass
-- unique_event_id
SELECT event_id, count(*) FROM gold.fct_access_event GROUP BY 1 HAVING count(*) > 1;
-- scd2_one_current_version
SELECT employee_id FROM gold.dim_identity GROUP BY 1 HAVING count(*) FILTER (WHERE is_current) <> 1;
-- scd2_no_overlap
SELECT a.employee_id FROM gold.dim_identity a JOIN gold.dim_identity b
  ON a.employee_id = b.employee_id AND a.identity_sk < b.identity_sk
 AND a.valid_from < b.valid_to AND b.valid_from < a.valid_to;
-- relationships_account
SELECT f.event_id FROM gold.fct_access_event f LEFT JOIN gold.dim_account a USING (account_id) WHERE a.account_id IS NULL;` }),
  T({ id: 'mart_access_daily', layer: 'serve', kind: 'model', col: 6, row: 1.4, deps: ['fct_access_event', 'dim_application', 'dim_date', 'dq_gold_checks'], dur: 26, label: 'mart_access_daily', title: 'Daily access mart (incremental)',
    plain: 'Daily totals per application: events, sign-ins, failed sign-ins and active accounts. The last 3 days are recalculated each night.',
    sql: `CREATE TABLE IF NOT EXISTS gold.mart_access_daily (event_date DATE, app_id VARCHAR, events BIGINT,
  logins BIGINT, failed_logins BIGINT, active_accounts BIGINT);

DELETE FROM gold.mart_access_daily
WHERE event_date >= (SELECT max(event_date) - INTERVAL 2 DAY FROM gold.fct_access_event);

INSERT INTO gold.mart_access_daily
SELECT event_date, app_id, count(*),
       count(*) FILTER (WHERE action = 'login'),
       count(*) FILTER (WHERE action = 'login' AND result = 'fail'),
       count(DISTINCT account_id)
FROM gold.fct_access_event
WHERE event_date > coalesce((SELECT max(event_date) FROM gold.mart_access_daily), DATE '1900-01-01')
GROUP BY 1, 2;` }),
  T({ id: 'mart_access_hygiene', layer: 'serve', kind: 'model', col: 6, row: 3, deps: ['dim_account', 'dim_identity', 'fct_entitlement', 'dq_gold_checks'], dur: 23, label: 'mart_access_hygiene', title: 'Access hygiene mart',
    plain: 'One row per account with the flags the access team acts on: dormant, orphan, leaver still enabled and missing MFA.',
    sql: `CREATE OR REPLACE TABLE gold.mart_access_hygiene AS
WITH as_of AS (SELECT max(event_date) AS d FROM gold.fct_access_event),
ent AS (SELECT account_id, count(*) AS n FROM gold.fct_entitlement GROUP BY 1)
SELECT a.account_id, a.username, a.account_type, a.employee_id, i.department, i.employment_status,
       coalesce(ent.n, 0) AS entitlements, a.last_logon,
       date_diff('day', CAST(a.last_logon AS DATE), as_of.d) AS days_since_logon,
       a.status = 'enabled' AND (a.last_logon IS NULL OR CAST(a.last_logon AS DATE) < as_of.d - 30) AS is_dormant,
       a.is_orphan,
       a.status = 'enabled' AND coalesce(i.employment_status = 'terminated', false) AS is_leaver_with_access,
       a.status = 'enabled' AND a.account_type IN ('user', 'admin') AND NOT a.mfa_enabled AS mfa_missing
FROM gold.dim_account a
CROSS JOIN as_of
LEFT JOIN gold.dim_identity i ON i.employee_id = a.employee_id AND i.is_current
LEFT JOIN ent ON ent.account_id = a.account_id;` }),
  T({ id: 'publish_dashboard', layer: 'serve', kind: 'publish', col: 7, row: 2.2, deps: ['mart_access_daily', 'mart_access_hygiene'], dur: 9, label: 'publish_dashboard', title: 'Publish dashboard',
    plain: 'Swaps the dashboard to the new data in one step, only after every blocking test has passed. Readers never see a half-loaded night.',
    sql: `-- atomic publish: the serving views point at the new snapshot only after the gate passed
CREATE OR REPLACE VIEW serving.identity_access_daily AS SELECT * FROM gold.mart_access_daily;
CREATE OR REPLACE VIEW serving.identity_access_hygiene AS SELECT * FROM gold.mart_access_hygiene;
INSERT INTO ops.publish_log VALUES ('{run_id}', now(), 'identity-access-analytics');` })
];
const TASK = Object.fromEntries(TASKS.map(t => [t.id, t]));
// SQL actually executed in the workbench, in dependency order (setup + every model)
const EXEC_ORDER = ['stg_employee_changes', 'stg_accounts', 'stg_access_events', 'stg_entitlements', 'dim_application', 'dim_identity', 'dim_account', 'dim_date', 'fct_access_event', 'fct_entitlement', 'mart_access_daily', 'mart_access_hygiene'];
const DQ_TESTS = [
  { id: 'valid_email', model: 'silver.stg_employee_changes', type: 'accepted pattern', sev: 'quarantine', desc: 'Email matches name@domain.tld after trimming and lower-casing.', sql: `SELECT lsn, email FROM bronze.hr_employees_cdc\nWHERE NOT regexp_full_match(lower(trim(email)), ${RE_EMAIL_SQL});` },
  { id: 'unique_lsn', model: 'silver.stg_employee_changes', type: 'unique', sev: 'quarantine', desc: 'Each HR change (LSN) appears once. Exact repeats are dropped; different payloads with the same LSN are quarantined.', sql: `SELECT lsn, count(*) AS copies, count(DISTINCT row_hash) AS versions\nFROM silver.v_hr_ranked GROUP BY lsn HAVING count(*) > 1;` },
  { id: 'not_null_employee_id', model: 'silver.stg_employee_changes', type: 'not null', sev: 'quarantine', desc: 'Every HR change carries an employee_id.', sql: `SELECT * FROM bronze.hr_employees_cdc WHERE employee_id IS NULL;` },
  { id: 'unique_account_id', model: 'silver.stg_accounts', type: 'unique', sev: 'block', desc: 'One row per account after picking the latest version.', sql: `SELECT account_id, count(*) FROM silver.stg_accounts GROUP BY 1 HAVING count(*) > 1;` },
  { id: 'accepted_status', model: 'silver.stg_accounts', type: 'accepted values', sev: 'block', desc: 'Account status is enabled or disabled.', sql: `SELECT status, count(*) FROM silver.stg_accounts\nWHERE status NOT IN ('enabled', 'disabled') GROUP BY 1;` },
  { id: 'not_null_event_ts', model: 'silver.stg_access_events', type: 'not null', sev: 'quarantine', desc: 'Every access event has a timestamp.', sql: `SELECT event_id, username, app_id FROM bronze.app_access_events WHERE event_ts IS NULL;` },
  { id: 'unique_event_id', model: 'silver.stg_access_events', type: 'unique', sev: 'drop duplicate', desc: 'Events delivered twice (at-least-once delivery) are loaded once.', sql: `SELECT event_id, count(*) AS copies FROM bronze.app_access_events\nGROUP BY 1 HAVING count(*) > 1 ORDER BY 2 DESC;` },
  { id: 'accepted_action', model: 'silver.stg_access_events', type: 'accepted values', sev: 'block', desc: 'Action is one of login, read, write, admin.', sql: `SELECT action, count(*) FROM silver.stg_access_events\nWHERE action NOT IN ('login', 'read', 'write', 'admin') GROUP BY 1;` },
  { id: 'relationships_account', model: 'gold.fct_access_event', type: 'referential integrity', sev: 'quarantine', desc: 'Every event and entitlement belongs to an account the directory knows.', sql: `SELECT e.event_id, e.username FROM silver.stg_access_events e\nWHERE NOT EXISTS (SELECT 1 FROM gold.dim_account a WHERE a.username = e.username);` },
  { id: 'scd2_one_current', model: 'gold.dim_identity', type: 'SCD2 integrity', sev: 'block', desc: 'Each person has exactly one current version.', sql: `SELECT employee_id, count(*) FILTER (WHERE is_current) AS current_rows\nFROM gold.dim_identity GROUP BY 1 HAVING current_rows <> 1;` },
  { id: 'scd2_no_overlap', model: 'gold.dim_identity', type: 'SCD2 integrity', sev: 'block', desc: 'Versions of the same person never overlap in time.', sql: `SELECT a.employee_id, a.valid_from, b.valid_from\nFROM gold.dim_identity a JOIN gold.dim_identity b\n  ON a.employee_id = b.employee_id AND a.identity_sk < b.identity_sk\n AND a.valid_from < b.valid_to AND b.valid_from < a.valid_to;` },
  { id: 'freshness_sources', model: 'bronze.*', type: 'freshness', sev: 'warn → block', desc: 'Every source landed before its deadline (warn at the expected time, block at 05:00).', sql: `SELECT 'app_access_events' AS source, max(_ingested_at) AS landed FROM bronze.app_access_events\nUNION ALL SELECT 'hr_employees_cdc', max(_ingested_at) FROM bronze.hr_employees_cdc\nUNION ALL SELECT 'dir_accounts', max(_ingested_at) FROM bronze.dir_accounts\nUNION ALL SELECT 'ent_drops', max(_ingested_at) FROM bronze.ent_drops;` },
  { id: 'volume_anomaly', model: 'bronze.app_access_events', type: 'row-count anomaly', sev: 'warn', desc: 'Tonight\u2019s event count is within \u00b135% of the trailing 7-day average.', sql: `WITH d AS (SELECT event_date, count(*) AS n FROM bronze.app_access_events GROUP BY 1)\nSELECT event_date, n, avg(n) OVER (ORDER BY event_date ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING) AS avg7\nFROM d ORDER BY event_date DESC;` },
  { id: 'schema_contract', model: 'bronze.dir_accounts', type: 'schema contract', sev: 'hold batch', desc: 'File headers and types match the registered contract. Additive columns pass, renames and type changes hold the batch.', sql: `SELECT _schema_version, count(*) AS rows FROM bronze.dir_accounts GROUP BY 1 ORDER BY 1;` }
];
/* ---------- bronze table contracts + CSV serialisation for DuckDB-WASM ---------- */
const BRONZE = {
  hr_employees_cdc: { key: 'hr', cols: { lsn: 'BIGINT', op: 'VARCHAR', employee_id: 'VARCHAR', first_name: 'VARCHAR', last_name: 'VARCHAR', email: 'VARCHAR', department: 'VARCHAR', job_title: 'VARCHAR', manager_id: 'VARCHAR', location: 'VARCHAR', employment_status: 'VARCHAR', hire_date: 'DATE', term_date: 'DATE', updated_at: 'TIMESTAMP', _batch_id: 'VARCHAR', _source_file: 'VARCHAR', _ingested_at: 'TIMESTAMP' } },
  dir_accounts: { key: 'dir', cols: { account_id: 'VARCHAR', username: 'VARCHAR', employee_id: 'VARCHAR', account_type: 'VARCHAR', status: 'VARCHAR', mfa_enabled: 'BOOLEAN', created_at: 'TIMESTAMP', last_logon: 'TIMESTAMP', modified_at: 'TIMESTAMP', _batch_id: 'VARCHAR', _source_file: 'VARCHAR', _ingested_at: 'TIMESTAMP', _schema_version: 'VARCHAR' } },
  app_access_events: { key: 'logs', cols: { event_id: 'VARCHAR', event_ts: 'TIMESTAMP', username: 'VARCHAR', app_id: 'VARCHAR', action: 'VARCHAR', result: 'VARCHAR', src_ip: 'VARCHAR', event_date: 'DATE', _batch_id: 'VARCHAR', _source_file: 'VARCHAR', _ingested_at: 'TIMESTAMP' } },
  ent_drops: { key: 'ent', cols: { app_id: 'VARCHAR', username: 'VARCHAR', entitlement: 'VARCHAR', granted_at: 'DATE', snapshot_date: 'DATE', _batch_id: 'VARCHAR', _source_file: 'VARCHAR', _ingested_at: 'TIMESTAMP' } },
  app_catalog: { key: 'cat', cols: { app_id: 'VARCHAR', app_name: 'VARCHAR', owner_team: 'VARCHAR', criticality: 'VARCHAR', hosts_pii: 'BOOLEAN' } }
};
function csvCell(v) { if (v == null) return ''; if (typeof v === 'boolean' || typeof v === 'number') return String(v); return '"' + String(v).replace(/"/g, '""') + '"'; }
function toCSV(rows, cols) { const out = [cols.join(',')]; for (const r of rows) out.push(cols.map(c => csvCell(r[c])).join(',')); return out.join('\n') + '\n'; }
function bronzeLoadSQL(t) { const cols = BRONZE[t].cols; return `CREATE OR REPLACE TABLE bronze.${t} AS SELECT * FROM read_csv('${t}.csv', header = true, columns = {${Object.entries(cols).map(([k, v]) => `'${k}': '${v}'`).join(', ')}});`; }
function bronzeCSVs(B) { const o = {}; for (const [t, d] of Object.entries(BRONZE)) o[t] = toCSV(B[d.key], Object.keys(d.cols)); return o; }
function splitSQL(s) { // split on ; at line end, ignoring comments
  const out = []; let cur = ''; for (const line of s.split('\n')) { cur += line + '\n'; if (/;\s*(--.*)?$/.test(line)) { const st = cur.trim(); if (st.replace(/--.*$/gm, '').trim()) out.push(st); cur = ''; } } if (cur.replace(/--.*$/gm, '').trim()) out.push(cur.trim()); return out; }
function pipelineStatements() { const st = ['CREATE SCHEMA IF NOT EXISTS bronze;', ...splitSQL(SQL_SETUP)]; EXEC_ORDER.forEach(id => splitSQL(TASK[id].sql).forEach(s => st.push(s))); return st; }
const PARITY_SQL = `SELECT 'silver.stg_employee_changes' AS t, count(*) AS n FROM silver.stg_employee_changes UNION ALL
SELECT 'silver.stg_accounts', count(*) FROM silver.stg_accounts UNION ALL
SELECT 'silver.stg_access_events', count(*) FROM silver.stg_access_events UNION ALL
SELECT 'silver.stg_entitlements', count(*) FROM silver.stg_entitlements UNION ALL
SELECT 'gold.dim_identity', count(*) FROM gold.dim_identity UNION ALL
SELECT 'gold.dim_account', count(*) FROM gold.dim_account UNION ALL
SELECT 'gold.fct_access_event', count(*) FROM gold.fct_access_event UNION ALL
SELECT 'gold.fct_entitlement', count(*) FROM gold.fct_entitlement UNION ALL
SELECT 'gold.dim_application', count(*) FROM gold.dim_application UNION ALL
SELECT 'gold.dim_date', count(*) FROM gold.dim_date UNION ALL
SELECT 'gold.mart_access_daily', count(*) FROM gold.mart_access_daily UNION ALL
SELECT 'gold.mart_access_hygiene', count(*) FROM gold.mart_access_hygiene UNION ALL
SELECT 'quarantine.rows', count(*) FROM quarantine.rows UNION ALL
SELECT 'x.current_versions', count(*) FROM gold.dim_identity WHERE is_current UNION ALL
SELECT 'x.null_identity_sk', count(*) FROM gold.fct_access_event WHERE identity_sk IS NULL UNION ALL
SELECT 'x.dormant', count(*) FROM gold.mart_access_hygiene WHERE is_dormant UNION ALL
SELECT 'x.orphan', count(*) FROM gold.mart_access_hygiene WHERE is_orphan UNION ALL
SELECT 'x.leaver_with_access', count(*) FROM gold.mart_access_hygiene WHERE is_leaver_with_access UNION ALL
SELECT 'x.mfa_missing', count(*) FROM gold.mart_access_hygiene WHERE mfa_missing UNION ALL
SELECT 'x.daily_logins', sum(logins) FROM gold.mart_access_daily UNION ALL
SELECT 'x.daily_active_sum', sum(active_accounts) FROM gold.mart_access_daily;`;
function parityJS(L) { const o = layerCounts(L); const G = L.G, h = G.mart_access_hygiene; Object.assign(o, { 'x.current_versions': G.dim_identity.filter(v => v.is_current).length, 'x.null_identity_sk': G.fct_access_event.filter(f => f.identity_sk == null).length, 'x.dormant': h.filter(x => x.is_dormant).length, 'x.orphan': h.filter(x => x.is_orphan).length, 'x.leaver_with_access': h.filter(x => x.is_leaver_with_access).length, 'x.mfa_missing': h.filter(x => x.mfa_missing).length, 'x.daily_logins': G.mart_access_daily.reduce((s, x) => s + x.logins, 0), 'x.daily_active_sum': G.mart_access_daily.reduce((s, x) => s + x.active_accounts, 0) }); return o; }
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
/* ---------- Layers, Data quality, Schema & CDC ---------- */
const TABLE_META = {
  'bronze.hr_employees_cdc': { grain: 'one row per CDC event as received', key: 'lsn (not unique in bronze)', part: '_batch_id', task: 'ingest_hr_cdc', desc: 'Raw change events from the HR system. Nothing is fixed here, so any later step can be replayed from it.' },
  'bronze.dir_accounts': { grain: 'one row per account change extracted', key: 'account_id + modified_at', part: '_batch_id', task: 'ingest_dir_accounts', desc: 'Incremental extracts from the corporate directory, tagged with the contract version they were loaded under.' },
  'bronze.app_access_events': { grain: 'one row per delivered log line', key: 'event_id (duplicates possible)', part: 'event_date', task: 'ingest_app_logs', desc: 'Sign-in and activity events from eight applications, partitioned by event_date.' },
  'bronze.ent_drops': { grain: 'one row per line in a drop file', key: 'app_id + username + entitlement + snapshot_date', part: 'snapshot_date', task: 'ingest_ent_drops', desc: 'Nightly permission snapshots dropped by three critical apps. Two snapshots are retained.' },
  'bronze.app_catalog': { grain: 'one row per application', key: 'app_id', part: '–', task: 'seed_app_catalog', desc: 'Reference list of applications (seed).' },
  'silver.stg_employee_changes': { grain: 'one row per unique HR change', key: 'lsn', part: '–', task: 'stg_employee_changes', desc: 'Cleaned HR changes: trimmed, lower-cased emails, first copy of each LSN only.' },
  'silver.stg_accounts': { grain: 'one row per account (latest)', key: 'account_id', part: '–', task: 'stg_accounts', desc: 'Current state of every directory account.' },
  'silver.stg_access_events': { grain: 'one row per unique event', key: 'event_id', part: 'event_date', task: 'stg_access_events', desc: 'Deduplicated, typed access events. Loaded incrementally by batch watermark.' },
  'silver.stg_entitlements': { grain: 'one row per permission in the latest snapshot', key: 'app_id + username + entitlement', part: '–', task: 'stg_entitlements', desc: 'The latest permission list per application.' },
  'gold.dim_identity': { grain: 'one row per person per version', key: 'identity_sk', part: '–', task: 'dim_identity', desc: 'SCD type 2 identity dimension with valid_from / valid_to / is_current.' },
  'gold.dim_account': { grain: 'one row per account', key: 'account_sk', part: '–', task: 'dim_account', desc: 'Account dimension linked to identities, with the orphan flag.' },
  'gold.dim_application': { grain: 'one row per application', key: 'app_id', part: '–', task: 'dim_application', desc: 'Application dimension.' },
  'gold.dim_date': { grain: 'one row per calendar day', key: 'date_key', part: '–', task: 'dim_date', desc: 'Calendar dimension.' },
  'gold.fct_access_event': { grain: 'one row per access event', key: 'event_id', part: 'event_date', task: 'fct_access_event', desc: 'Central fact table of the star schema, joined point-in-time to dim_identity.' },
  'gold.fct_entitlement': { grain: 'one row per account permission', key: 'snapshot_date + app_id + account_id + entitlement', part: 'snapshot_date', task: 'fct_entitlement', desc: 'Permission snapshot fact.' },
  'gold.mart_access_daily': { grain: 'one row per day per application', key: 'event_date + app_id', part: 'event_date', task: 'mart_access_daily', desc: 'Serving mart for the activity charts.' },
  'gold.mart_access_hygiene': { grain: 'one row per account', key: 'account_id', part: '–', task: 'mart_access_hygiene', desc: 'Serving mart with the access hygiene flags.' },
  'quarantine.rows': { grain: 'one row per rejected record', key: 'source_model + record_key', part: 'batch_id', task: null, desc: 'Every row a test refused, with the reason. Quarantined rows never reach gold.' }
};
function tableRows(name) { const [s, t] = name.split('.'); const W = STATE.W, L = STATE.L; if (s === 'bronze') return W[BRONZE[t].key]; if (s === 'silver') return L.S[t]; if (s === 'gold') return L.G[t]; return L.Q; }
function colsOf(name, rows) { const [s, t] = name.split('.'); if (s === 'bronze') return Object.entries(BRONZE[t].cols); const r = rows[0] || {}; return Object.keys(r).filter(k => !k.startsWith('_') || k === '_batch_id').map(k => { const v = rows.find(x => x[k] != null)?.[k]; const ty = typeof v === 'boolean' ? 'BOOLEAN' : typeof v === 'number' ? 'BIGINT' : /^\d{4}-\d\d-\d\d \d\d:/.test(v) ? 'TIMESTAMP' : /^\d{4}-\d\d-\d\d$/.test(v) ? 'DATE' : 'VARCHAR'; return [k, ty]; }); }
const cellv = v => v == null ? '<i class="nul">NULL</i>' : typeof v === 'boolean' ? `<i class="bool">${v}</i>` : esc(String(v).length > 60 ? String(v).slice(0, 58) + '…' : v);
function rowsTable(rows, cols, opt = {}) { return `<div class="tw" tabindex="0" role="region" aria-label="${esc(opt.label || 'Sample rows')}, scrollable"><table class="tbl mono-t"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${cellv(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
RENDER.layers = (arg) => {
  const names = Object.keys(TABLE_META); const name = names.includes(arg) ? arg : (STATE.sel.table || 'gold.fct_access_event'); STATE.sel.table = name;
  const rows = tableRows(name), cols = colsOf(name, rows), m = TABLE_META[name], layer = name.split('.')[0];
  const groups = ['bronze', 'silver', 'gold', 'quarantine'];
  const list = groups.map(g => `<div class="tl-g"><div class="tl-h"><i class="ld l-${g === 'quarantine' ? 'q' : g}"></i>${g}</div>${names.filter(n => n.startsWith(g + '.')).map(n => `<a href="#/layers/${n}" class="tl-i${n === name ? ' on' : ''}"${n === name ? ' aria-current="true"' : ''}><span>${esc(n.split('.')[1])}</span><small>${fmt(tableRows(n).length)}</small></a>`).join('')}</div>`).join('');
  const sample = layer === 'gold' && name === 'gold.dim_identity' ? rows.filter(r => r.employee_id === (STATE.sel.emp || topChanger())).concat(rows.slice(0, 4)).slice(0, 8) : rows.slice(-8);
  const showCols = cols.map(c => c[0]).filter(c => c !== '_source_file' || layer === 'bronze').slice(0, layer === 'bronze' ? 12 : 14);
  const t = m.task && TASK[m.task];
  return `<div class="ph"><div><p class="eyebrow">Data</p><h1>Layers</h1><p class="lede">Every table in the lakehouse: what one row means, its key, how it is partitioned, its columns, the latest rows and the SQL that builds it.</p></div></div>
  <div class="lay">
    <nav class="tlist" aria-label="Tables" data-tip="Table browser">${list}</nav>
    <div class="lay-m">
      ${panel(name, 'Table details', `<div class="tmeta">${layerChip(layer === 'quarantine' ? 'check' : layer)}<span>Rows <b>${fmt(rows.length)}</b></span><span>Columns <b>${cols.length}</b></span><span>Grain <b>${esc(m.grain)}</b></span><span>Key <b class="mono">${esc(m.key)}</b></span><span>Partition <b class="mono">${esc(m.part)}</b></span></div><p class="plain">${esc(m.desc)}</p>
        <div class="cols">${cols.map(([c, ty]) => `<span class="colc"><b class="mono">${esc(c)}</b><i>${esc(ty)}</i></span>`).join('')}</div>`, { hid: 'h-tbl', right: `<a class="btn sm" href="#/sql" data-presettable="${esc(name)}">${ic('sql')}Query</a>` })}
      ${panel('Latest rows', 'Latest rows', rowsTable(sample, showCols, { label: name + ' rows' }), { sub: name === 'gold.dim_identity' ? 'Includes every version of one person, to show SCD type 2.' : 'The last 8 rows loaded.' })}
      ${t ? panel('Transformation SQL', 'Transformation SQL', sqlBlock(t.sql, t.id + '.sql'), { sub: esc(t.plain) }) : panel('How rows get here', 'Transformation SQL', `<p class="plain">Each model inserts the rows its tests refuse into this table, in the same SQL step. See the INSERT INTO quarantine.rows statements in stg_employee_changes, stg_access_events, fct_access_event and fct_entitlement.</p>`)}
    </div></div>`;
};
function topChanger() { const c = {}; STATE.L.G.dim_identity.forEach(v => c[v.employee_id] = (c[v.employee_id] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]; }
// ----- data quality -----
function dqResults() {
  const L = STATE.L, B = STATE.W, Q = L.Q; const cnt = r => Q.filter(x => x.reason === r).length;
  const lr = lastRun(); const lab = lr.kind === 'lab' ? STATE.lab : null;
  const dupEv = B.logs.length - B.logs.filter(x => x.event_ts != null).length - 0; // not used
  const evIds = {}; B.logs.forEach(x => { if (x.event_ts != null) evIds[x.event_id] = (evIds[x.event_id] || 0) + 1; }); const evDup = Object.values(evIds).reduce((s, n) => s + n - 1, 0);
  const R = { valid_email: ['quarantined', cnt('invalid_email')], unique_lsn: ['quarantined', cnt('conflicting_duplicate'), lab && lab.info.dup ? `${lab.info.dup.exact} exact repeats dropped` : '0 repeats'], not_null_employee_id: ['pass', 0], unique_account_id: ['pass', 0], accepted_status: ['pass', 0], not_null_event_ts: ['quarantined', cnt('missing_timestamp')], unique_event_id: ['dropped', evDup], accepted_action: ['pass', 0], relationships_account: ['quarantined', cnt('orphan_fk_account')], scd2_one_current: ['pass', 0], scd2_no_overlap: ['pass', 0], freshness_sources: [lr.faults.includes('late_file') ? 'warn' : 'pass', lr.faults.includes('late_file') ? 1 : 0, lr.faults.includes('late_file') ? 'Paylane drop 17 min past 02:30 (recovered)' : 'all sources on time'], volume_anomaly: ['pass', 0, 'within ±35% of 7-day avg'], schema_contract: [lr.faults.includes('schema_change') ? 'held' : 'pass', lr.faults.includes('schema_change') ? lab.info.schema.rows : 0, lr.faults.includes('schema_change') ? 'batch held, replayed under v3' : 'all contracts match'] };
  return R;
}
RENDER.quality = () => {
  const R = dqResults(), Q = STATE.L.Q; const reasons = [...new Set(Q.map(q => q.reason))]; const f = STATE.sel.qr || 'all';
  const shown = Q.filter(q => f === 'all' || q.reason === f).slice().reverse();
  const pass = Object.values(R).filter(r => r[0] === 'pass').length;
  const trend = STATE.runs.slice(-15).map(r => `<i class="${r.dq.warn ? 'w' : ''} ${r.kind === 'lab' ? 'lab' : ''}" style="height:${10 + r.quarantined * 4}px" data-tipt="${esc(r.run_id + ': ' + r.quarantined + ' rows quarantined, ' + r.dq.pass + '/14 tests passed')}"></i>`).join('');
  const stLab = { pass: 'Pass', quarantined: 'Rows quarantined', dropped: 'Duplicates dropped', warn: 'Warning', held: 'Batch held' };
  const lr = lastRun(); const conf = lr.kind === 'lab' && STATE.lab.info.dup ? STATE.lab.info.dup.conf : [];
  return `<div class="ph"><div><p class="eyebrow">Data</p><h1>Data quality</h1><p class="lede">14 tests run inside the pipeline. Bad rows are quarantined with a reason instead of breaking the run, and blocking tests stop the dashboard from publishing.</p></div></div>
  <div class="kpis k4">
    ${kpi('Tests defined', DQ_TESTS.length, 'not null · unique · freshness · RI · SCD2 · contract', { tip: 'Tests defined' })}
    ${kpi('Clean on last run', `${pass}<small>/${DQ_TESTS.length}</small>`, 'the rest caught rows and handled them', { tip: 'Clean on last run' })}
    ${kpi('Rows in quarantine', fmt(Q.length), `${reasons.length} reasons · 0 reached gold`, { tip: 'Rows in quarantine' })}
    ${kpi('Blocking failures', '0', 'dashboard published every night', { tip: 'Blocking failures' })}
  </div>
  ${panel('Tests', 'Tests', `<div class="tw" tabindex="0" role="region" aria-label="Tests, scrollable"><table class="tbl"><thead><tr><th scope="col">Test</th><th scope="col">Model</th><th scope="col">Type</th><th scope="col">On failure</th><th scope="col">Last run</th><th scope="col" class="r">Rows</th><th scope="col">Note</th><th scope="col"><span class="sr">SQL</span></th></tr></thead><tbody>${DQ_TESTS.map(t => { const r = R[t.id]; return `<tr><td class="mono">${esc(t.id)}</td><td class="mono mu">${esc(t.model)}</td><td>${esc(t.type)}</td><td>${esc(t.sev)}</td><td><span class="st st-${r[0] === 'pass' ? 'success' : r[0] === 'warn' || r[0] === 'held' ? 'deferred' : 'q'}">${stLab[r[0]]}</span></td><td class="r">${fmt(r[1])}</td><td class="mu">${esc(r[2] || t.desc)}</td><td><a class="btn xs" href="#/sql" data-presetsql="${esc(t.id)}" aria-label="Open ${esc(t.id)} in SQL workbench">SQL</a></td></tr>`; }).join('')}</tbody></table></div>`, { sub: 'Each test is a SQL query that returns the failing rows. Zero rows means pass.' })}
  <div class="g2 g2-wide">
  ${panel('Quarantine', 'Quarantine', `<div class="chips" role="group" aria-label="Filter by reason">${['all', ...reasons].map(r => `<button type="button" class="chip${f === r ? ' on' : ''}" data-qr="${r}" aria-pressed="${f === r}">${r === 'all' ? 'All' : esc(r)} <small>${r === 'all' ? Q.length : Q.filter(q => q.reason === r).length}</small></button>`).join('')}</div>
    <div class="tw" tabindex="0" role="region" aria-label="Quarantined rows, scrollable"><table class="tbl"><thead><tr><th scope="col">Batch</th><th scope="col">Model</th><th scope="col">Record</th><th scope="col">Reason</th><th scope="col">Status</th><th scope="col">Payload</th></tr></thead><tbody>${shown.slice(0, 60).map(q => { const p = JSON.parse(q.payload); const st = q.reason === 'conflicting_duplicate' ? 'Resolved · original kept' : q.reason === 'orphan_fk_account' ? 'Held · re-checked nightly' : 'Held · owner notified'; return `<tr><td class="mono">${esc(q.batch_id)}</td><td class="mono mu">${esc(q.source_model.split('.')[1])}</td><td class="mono">${esc(q.record_key)}</td><td><span class="st st-q">${esc(q.reason)}</span></td><td class="mu">${st}</td><td class="mono mu small">${esc(q.reason === 'invalid_email' ? 'email=' + JSON.stringify(p.email) : q.reason === 'missing_timestamp' ? 'event_ts=null · ' + p.username + ' · ' + p.app_id : q.reason === 'conflicting_duplicate' ? 'department=' + p.department + ' (already loaded with a different value)' : 'username=' + p.username)}</td></tr>`; }).join('')}</tbody></table></div>`, { sub: 'Rows refused by a test, newest first. They stay out of gold and can be replayed after a fix.' })}
  ${panel('Quarantine per run', 'Quarantine per run', `<div class="spark">${trend}</div><p class="note">Bar height = rows quarantined in that run. Orange marks a warning.</p>${conf.length ? `<h3 class="h3">Conflicting duplicates in the last lab run</h3>${rowsTable(conf.map(c => ({ lsn: c.lsn, employee: c.name, loaded: c.was, resent: c.sent })), ['lsn', 'employee', 'loaded', 'resent'], { label: 'Conflicting duplicates' })}` : ''}`)}
  </div>`;
};
RENDER.quality_after = () => { $('#view').addEventListener('click', e => { const b = e.target.closest('[data-qr]'); if (b) { STATE.sel.qr = b.dataset.qr; route(); $(`[data-qr="${b.dataset.qr}"]`)?.focus(); } }); };
// ----- schema & CDC -----
const CONTRACTS = () => { const lr = STATE.runs.find(r => r.faults && r.faults.includes('schema_change') && r.kind === 'lab'); return [
  { src: 'peoplecore.cdc', table: 'bronze.hr_employees_cdc', ver: 'v4', cols: 14, since: '2026-09-14', mode: 'additive allowed', st: 'ok' },
  { src: 'directory.accounts', table: 'bronze.dir_accounts', ver: lr ? 'v3' : 'v2', cols: lr ? 10 : 9, since: lr ? '2026-12-12' : '2026-06-02', mode: 'additive allowed · renames & type changes hold the batch', st: lr ? 'changed' : 'ok' },
  { src: 'applogs.access', table: 'bronze.app_access_events', ver: 'v5', cols: 8, since: '2026-10-20', mode: 'additive allowed', st: 'ok' },
  { src: 'drops.entitlements', table: 'bronze.ent_drops', ver: 'v2', cols: 5, since: '2026-03-11', mode: 'strict', st: 'ok' }]; };
RENDER.schema = () => {
  const L = STATE.L, W = STATE.W; const emp = STATE.sel.emp && L.G.dim_identity.some(v => v.employee_id === STATE.sel.emp) ? STATE.sel.emp : topChanger(); STATE.sel.emp = emp;
  const vers = L.G.dim_identity.filter(v => v.employee_id === emp); const t0 = new Date('2026-11-01T00:00:00Z').getTime(), t1 = new Date('2026-12-13T00:00:00Z').getTime();
  const xp = ts => pct(new Date(ts.replace(' ', 'T') + 'Z').getTime() - t0, t1 - t0);
  const multi = Object.entries(L.G.dim_identity.reduce((m, v) => (m[v.employee_id] = (m[v.employee_id] || 0) + 1, m), {})).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 30);
  const accs = L.G.dim_account.filter(a => a.employee_id === emp).map(a => a.account_id); const evs = L.G.fct_access_event.filter(f => accs.includes(f.account_id));
  const exEv = vers.length > 1 ? [evs.find(f => f.identity_sk === vers[0].identity_sk), evs.filter(f => f.identity_sk === vers[vers.length - 1].identity_sk).pop()].filter(Boolean) : evs.slice(-2);
  const byDay = W.batches.map(b => ({ d: b.d, ...b.n, lab: b.lab })); const mx = Math.max(...byDay.map(b => b.logs + b.dir + b.hr));
  const drift = [{ at: '2026-06-02', src: 'directory.accounts', ch: 'added column mfa_enabled (BOOLEAN)', act: 'auto-accepted (additive) → v2' }, { at: '2026-09-14', src: 'peoplecore.cdc', ch: 'added column location', act: 'auto-accepted (additive) → v4' }, { at: '2026-10-20', src: 'applogs.access', ch: 'added column src_ip', act: 'auto-accepted (additive) → v5' }];
  STATE.runs.filter(r => r.kind === 'lab' && r.faults.includes('schema_change')).forEach(r => drift.push({ at: '2026-12-12', src: 'directory.accounts', ch: 'renamed last_logon → last_logon_at · mfa_enabled BOOLEAN → Y/N · added department_code', act: `batch held, mapping approved → v3, replayed (${r.run_id.split('__').pop()})` }));
  return `<div class="ph"><div><p class="eyebrow">Data</p><h1>Schema & CDC</h1><p class="lede">Data contracts catch schema drift before it reaches a table, watermarks keep every load incremental, and the identity dimension keeps full history with SCD type 2.</p></div></div>
  <div class="g2 g2-wide">
    ${panel('Data contracts', 'Data contracts', `<div class="tw" tabindex="0" role="region" aria-label="Data contracts, scrollable"><table class="tbl"><thead><tr><th scope="col">Contract</th><th scope="col">Lands in</th><th scope="col">Version</th><th scope="col" class="r">Columns</th><th scope="col">Since</th><th scope="col">Drift policy</th></tr></thead><tbody>${CONTRACTS().map(c => `<tr><td class="mono">${c.src}</td><td class="mono mu">${c.table}</td><td><span class="st st-${c.st === 'ok' ? 'success' : 'deferred'}">${c.ver}</span></td><td class="r">${c.cols}</td><td class="mono">${c.since}</td><td class="mu">${c.mode}</td></tr>`).join('')}</tbody></table></div>`, { sub: 'The schema each source promised. Every file is checked against it on arrival.' })}
    ${panel('Drift events', 'Drift events', `<ol class="tline">${drift.slice().reverse().map(d => `<li><span class="mono">${d.at}</span><b>${esc(d.src)}</b><span>${esc(d.ch)}</span><em>${esc(d.act)}</em></li>`).join('')}</ol><a class="btn sm" href="#/lab/schema_change">${ic('lab')}Inject a schema change</a>`, { sub: 'Additive changes pass automatically. Anything that could silently change meaning holds the batch.' })}
  </div>
  <div class="g2 g2-wide">
    ${panel('Incremental loads & watermarks', 'Incremental loads', `<div class="tw" tabindex="0" role="region" aria-label="Watermarks, scrollable"><table class="tbl"><thead><tr><th scope="col">Model / source</th><th scope="col">Method</th><th scope="col">High-water mark</th></tr></thead><tbody>
      <tr><td class="mono">ingest_hr_cdc</td><td>CDC log sequence (LSN)</td><td class="mono">${fmt(Math.max(...W.hr.map(x => x.lsn)))}</td></tr>
      <tr><td class="mono">ingest_dir_accounts</td><td>modified_at watermark</td><td class="mono">${esc(W.dir.reduce((m, x) => x.modified_at > m ? x.modified_at : m, ''))}</td></tr>
      <tr><td class="mono">stg_access_events</td><td>batch watermark (ops.watermarks)</td><td class="mono">${esc(W.logs.reduce((m, x) => x._batch_id > m ? x._batch_id : m, ''))}</td></tr>
      <tr><td class="mono">fct_access_event</td><td>3-day lookback + anti-join</td><td class="mono">${esc(L.M.asof)}</td></tr>
      <tr><td class="mono">mart_access_daily</td><td>delete + insert last 3 days</td><td class="mono">${esc(L.M.asof)}</td></tr></tbody></table></div>
      <h3 class="h3">Rows landed per night</h3><div class="stack" role="img" aria-label="Rows landed per night by source">${byDay.map(b => `<div class="sk${b.lab ? ' lab' : ''}" data-tipt="${esc(`${b.d}: ${b.logs} events, ${b.dir} account changes, ${b.hr} HR changes`)}"><div class="skb"><i class="a" style="height:${pct(b.logs, mx)}%"></i><i class="b" style="height:${pct(b.dir, mx)}%"></i><i class="c" style="height:${pct(b.hr, mx) + 1}%"></i></div><span>${b.d.slice(8)}</span></div>`).join('')}</div><div class="hb-l"><span><i class="sw ka"></i>App events</span><span><i class="sw kb"></i>Account changes</span><span><i class="sw kc"></i>HR changes</span></div>`, { sub: 'Only what changed is read each night. A full reload would read every row again.' })}
    ${panel('SCD type 2: identity history', 'SCD type 2', `<label class="sel" data-tip="Identity picker"><span>Person</span><select id="empSel" aria-label="Select person">${multi.map(([id, n]) => { const v = L.G.dim_identity.find(x => x.employee_id === id && x.is_current); return `<option value="${id}"${id === emp ? ' selected' : ''}>${esc(v.full_name)} · ${id} · ${n} versions</option>`; }).join('')}</select></label>
      <div class="scd" role="img" aria-label="Version timeline">${vers.map((v, i) => `<div class="scd-v${v.is_current ? ' cur' : ''}" style="left:${xp(v.valid_from)}%;width:${Math.max(1.5, xp(v.valid_to > '2026-12-13' ? '2026-12-13 00:00:00' : v.valid_to) - xp(v.valid_from))}%" data-tipt="${esc(`v${i + 1}: ${v.department} · ${v.job_title} · ${v.employment_status} (${v.valid_from.slice(0, 10)} → ${v.is_current ? 'now' : v.valid_to.slice(0, 10)})`)}"><span>v${i + 1}</span></div>`).join('')}<div class="scd-ax"><span>1 Nov</span><span>15 Nov</span><span>1 Dec</span><span>12 Dec</span></div></div>
      ${rowsTable(vers.map(v => ({ identity_sk: v.identity_sk, department: v.department, job_title: v.job_title, status: v.employment_status, valid_from: v.valid_from, valid_to: v.valid_to, is_current: v.is_current })), ['identity_sk', 'department', 'job_title', 'status', 'valid_from', 'valid_to', 'is_current'], { label: 'Versions' })}
      ${exEv.length ? `<h3 class="h3">Point-in-time join in fct_access_event</h3>${rowsTable(exEv.map(f => ({ event_ts: f.event_ts, app: f.app_id, action: f.action, identity_sk: f.identity_sk, department_then: (L.G.dim_identity.find(v => v.identity_sk === f.identity_sk) || {}).department })), ['event_ts', 'app', 'action', 'identity_sk', 'department_then'], { label: 'Point in time events' })}<p class="note">Each event points to the version that was valid when it happened, so last month\u2019s access is reported under last month\u2019s department.</p>` : ''}`, { sub: 'A new version opens only when a tracked attribute changes: department, job title, manager or employment status.' })}
  </div>`;
};
RENDER.schema_after = () => { $('#empSel').addEventListener('change', e => { STATE.sel.emp = e.target.value; route(); $('#empSel').focus(); }); };
/* ---------- Lineage, Performance & cost, Serving dashboard, For managers ---------- */
const LN = [
  ['bronze.hr_employees_cdc', 0, 0.5], ['bronze.dir_accounts', 0, 1.5], ['bronze.app_access_events', 0, 2.5], ['bronze.ent_drops', 0, 3.5], ['bronze.app_catalog', 0, 4.5],
  ['silver.stg_employee_changes', 1, 0.5], ['silver.stg_accounts', 1, 1.5], ['silver.stg_access_events', 1, 2.5], ['silver.stg_entitlements', 1, 3.5],
  ['gold.dim_identity', 2, 0.5], ['gold.dim_account', 2, 1.5], ['gold.fct_access_event', 2, 2.5], ['gold.fct_entitlement', 2, 3.5], ['gold.dim_application', 2, 4.5], ['gold.dim_date', 2, 5.5],
  ['gold.mart_access_hygiene', 3, 1.5], ['gold.mart_access_daily', 3, 3.5],
  ['dash.hygiene_kpis', 4, 1.5], ['dash.signin_charts', 4, 3.5]];
const LE = [['bronze.hr_employees_cdc', 'silver.stg_employee_changes'], ['bronze.dir_accounts', 'silver.stg_accounts'], ['bronze.app_access_events', 'silver.stg_access_events'], ['bronze.ent_drops', 'silver.stg_entitlements'], ['bronze.app_catalog', 'gold.dim_application'],
  ['silver.stg_employee_changes', 'gold.dim_identity'], ['silver.stg_accounts', 'gold.dim_account'], ['gold.dim_identity', 'gold.dim_account'], ['silver.stg_access_events', 'gold.fct_access_event'], ['gold.dim_account', 'gold.fct_access_event'], ['gold.dim_identity', 'gold.fct_access_event'], ['silver.stg_entitlements', 'gold.fct_entitlement'], ['gold.dim_account', 'gold.fct_entitlement'],
  ['gold.fct_access_event', 'gold.mart_access_daily'], ['gold.dim_application', 'gold.mart_access_daily'], ['gold.dim_date', 'gold.mart_access_daily'], ['gold.dim_account', 'gold.mart_access_hygiene'], ['gold.dim_identity', 'gold.mart_access_hygiene'], ['gold.fct_entitlement', 'gold.mart_access_hygiene'], ['gold.fct_access_event', 'gold.mart_access_hygiene'],
  ['gold.mart_access_hygiene', 'dash.hygiene_kpis'], ['gold.mart_access_daily', 'dash.signin_charts']];
const COL_LIN = {
  'Dormant accounts': { target: 'gold.mart_access_hygiene.is_dormant', chains: [
    [['bronze.dir_accounts', 'last_logon', 'raw value from the directory export'], ['silver.stg_accounts', 'last_logon', 'latest row per account_id (QUALIFY row_number() … = 1)'], ['gold.dim_account', 'last_logon', 'passthrough'], ['gold.mart_access_hygiene', 'is_dormant', "status = 'enabled' AND (last_logon IS NULL OR CAST(last_logon AS DATE) < as_of - 30)"], ['dash.hygiene_kpis', 'Dormant accounts', 'count(*) FILTER (WHERE is_dormant)']],
    [['bronze.app_access_events', 'event_ts', 'raw'], ['silver.stg_access_events', 'event_date', 'CAST(event_ts AS DATE)'], ['gold.fct_access_event', 'event_date', 'passthrough'], ['gold.mart_access_hygiene', 'as_of', 'max(event_date): the night being reported']]] },
  'Leavers still enabled': { target: 'gold.mart_access_hygiene.is_leaver_with_access', chains: [
    [['bronze.hr_employees_cdc', 'employment_status', 'CDC event payload'], ['silver.stg_employee_changes', 'employment_status', 'first copy of each LSN'], ['gold.dim_identity', 'employment_status', 'SCD2 version, is_current = true'], ['gold.mart_access_hygiene', 'is_leaver_with_access', "status = 'enabled' AND employment_status = 'terminated'"], ['dash.hygiene_kpis', 'Leavers still enabled', 'count(*) FILTER (WHERE is_leaver_with_access)']],
    [['bronze.dir_accounts', 'status', 'raw'], ['silver.stg_accounts', 'status', 'latest per account'], ['gold.dim_account', 'status', 'passthrough'], ['gold.mart_access_hygiene', 'is_leaver_with_access', 'joined on employee_id']]] },
  'Failed sign-ins': { target: 'gold.mart_access_daily.failed_logins', chains: [
    [['bronze.app_access_events', 'result, action', 'raw log fields'], ['silver.stg_access_events', 'result, action', 'deduplicated on event_id'], ['gold.fct_access_event', 'result, action', 'only events with a known account (RI)'], ['gold.mart_access_daily', 'failed_logins', "count(*) FILTER (WHERE action = 'login' AND result = 'fail')"], ['dash.signin_charts', 'Failed sign-ins', 'sum by day / app']]] },
  'Department at time of event': { target: 'gold.fct_access_event.identity_sk', chains: [
    [['bronze.hr_employees_cdc', 'department, updated_at', 'CDC payload'], ['silver.stg_employee_changes', 'department', 'trim()'], ['gold.dim_identity', 'identity_sk, valid_from, valid_to', 'new version when department, title, manager or status changes'], ['gold.fct_access_event', 'identity_sk', 'event_ts >= valid_from AND event_ts < valid_to']],
    [['bronze.dir_accounts', 'employee_id', 'raw'], ['silver.stg_accounts', 'employee_id', "nullif(trim(employee_id), '')"], ['gold.dim_account', 'employee_id', 'passthrough'], ['gold.fct_access_event', 'identity_sk', 'join key to dim_identity']]] },
  'Orphan accounts': { target: 'gold.dim_account.is_orphan', chains: [
    [['bronze.dir_accounts', 'employee_id, account_type', 'raw'], ['silver.stg_accounts', 'employee_id', "nullif(trim(employee_id), '')"], ['gold.dim_account', 'is_orphan', "account_type IN ('user','admin') AND no matching identity"], ['gold.mart_access_hygiene', 'is_orphan', 'passthrough'], ['dash.hygiene_kpis', 'Orphan accounts', 'count(*) FILTER (WHERE is_orphan)']],
    [['bronze.hr_employees_cdc', 'employee_id', 'raw'], ['silver.stg_employee_changes', 'employee_id', 'not null test'], ['gold.dim_identity', 'employee_id', 'distinct employee_id'], ['gold.dim_account', 'is_orphan', 'LEFT JOIN … IS NULL']]] }
};
RENDER.lineage = () => {
  const sel = STATE.sel.lin && COL_LIN[STATE.sel.lin] ? STATE.sel.lin : 'Dormant accounts'; STATE.sel.lin = sel; const node = STATE.sel.lnode || null;
  const cl = COL_LIN[sel]; const onPath = new Set(cl.chains.flat().map(h => h[0])); const pathEdges = new Set(); cl.chains.forEach(ch => ch.forEach((h, i) => { if (i) pathEdges.add(ch[i - 1][0] + '>' + h[0]); }));
  let up = new Set(), down = new Set(); if (node) { const walk = (n, dir, set) => LE.forEach(([a, b]) => { const [f, t] = dir ? [a, b] : [b, a]; if (f === n && !set.has(t)) { set.add(t); walk(t, dir, set); } }); walk(node, false, up); walk(node, true, down); }
  const NW = 178, NH = 34, CW = 236, RH = 52; const pos = Object.fromEntries(LN.map(([n, c, r]) => [n, { x: 14 + c * CW, y: 26 + r * RH }]));
  const edges = LE.map(([a, b]) => { const p = pos[a], q = pos[b]; let d; if (Math.abs(p.x - q.x) < 2) d = `M${p.x + NW - 20} ${p.y + NH} L${q.x + NW - 20} ${q.y}`; else { const x1 = p.x + NW, y1 = p.y + NH / 2, x2 = q.x, y2 = q.y + NH / 2, m = (x1 + x2) / 2; d = `M${x1} ${y1} C${m} ${y1},${m} ${y2},${x2} ${y2}`; } const hot = node ? ((up.has(a) || a === node) && (b === node || up.has(b))) || ((down.has(b) || b === node) && (a === node || down.has(a))) : pathEdges.has(a + '>' + b); return `<path class="le${hot ? ' hot' : ''}" d="${d}"/>`; }).join('');
  const lay = n => n.startsWith('dash') ? 'serve' : n.includes('mart_') ? 'serve' : n.split('.')[0];
  const nodes = LN.map(([n]) => { const p = pos[n]; const hot = node ? (n === node || up.has(n) || down.has(n)) : onPath.has(n); return `<g class="ln l-${lay(n)}${hot ? ' hot' : ''}${n === node ? ' sel' : ''}" transform="translate(${p.x},${p.y})" data-ln="${n}" tabindex="0" role="button" aria-label="${esc(n)}" data-tipt="${esc((TABLE_META[n] || { desc: n.startsWith('dash') ? 'A tile on the serving dashboard.' : '' }).desc)}" data-tiph="${esc(n)}"><rect width="${NW}" height="${NH}" rx="6"/><rect class="lb" width="3.5" height="${NH - 12}" x="0" y="6" rx="2"/><text x="12" y="21.5">${esc(n.replace('bronze.', '').replace('silver.', '').replace('gold.', '').replace('dash.', '▣ '))}</text></g>`; }).join('');
  const hdr = ['Bronze', 'Silver', 'Gold', 'Marts', 'Dashboard'].map((h, i) => `<text class="lane" x="${14 + i * CW}" y="12">${h.toUpperCase()}</text>`).join('');
  return `<div class="ph"><div><p class="eyebrow">Data</p><h1>Lineage</h1><p class="lede">Where every number comes from. Pick a dashboard figure to trace it column by column back to the source, or select any table to see everything upstream and downstream of it.</p></div></div>
  <div class="chips" role="group" aria-label="Trace a figure">${Object.keys(COL_LIN).map(k => `<button type="button" class="chip${k === sel && !node ? ' on' : ''}" data-lin="${esc(k)}" aria-pressed="${k === sel && !node}">${esc(k)}</button>`).join('')}${node ? `<button type="button" class="chip on" data-clear="1">${esc(node)} ✕</button>` : ''}</div>
  ${panel('Lineage graph', 'Lineage graph', `<div class="dagwrap"><svg class="lin" viewBox="0 0 ${14 + 4 * CW + NW + 14} ${26 + 6.5 * RH}" role="group" aria-label="Table lineage graph">${hdr}${edges}${nodes}</svg></div>`, { sub: node ? `Showing everything upstream and downstream of ${esc(node)}.` : `Highlighted: the tables that feed “${esc(sel)}”.` })}
  ${panel(`Column path: ${sel}`, 'Column path', `<p class="plain mono">${esc(cl.target)}</p><div class="cpaths">${cl.chains.map((ch, k) => `<ol class="cpath">${ch.map(([n, c, e]) => `<li><span class="lchip l-${lay(n)}">${esc(n.split('.')[0])}</span><b class="mono">${esc(n.split('.')[1])}.${esc(c)}</b><code>${esc(e)}</code></li>`).join('')}</ol>`).join('')}</div>`, { sub: 'Each step shows the column and the exact expression that produced it.', hid: 'h-colpath' })}`;
};
RENDER.lineage_after = () => { const v = $('#view'); v.addEventListener('click', e => { const c = e.target.closest('[data-lin]'); if (c) { STATE.sel.lin = c.dataset.lin; STATE.sel.lnode = null; route(); return; } if (e.target.closest('[data-clear]')) { STATE.sel.lnode = null; route(); return; } const n = e.target.closest('[data-ln]'); if (n) { STATE.sel.lnode = n.dataset.ln; route(); $(`[data-ln="${n.dataset.ln}"]`)?.focus(); } }); v.addEventListener('keydown', e => { const n = e.target.closest('[data-ln]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); n.click(); } }); };
// ----- performance & cost -----
function unoptRuntime() { const hooks = Object.fromEntries(Object.entries(UNOPT).map(([id, m]) => [id, (ti, s, d) => { const e = s + Math.round(d * m); ti.segs.push({ s, e, st: 'running' }); ti.end = e; }])); const t = schedule('b20261210', hooks); return Math.max(...Object.values(t).map(x => x.end)) - secOf(RUN_START); }
function OPTS() { const L = STATE.L; const noop = L.S.stg_employee_changes.length - L.G.dim_identity.length; return [
  { t: 'Incremental fact load', task: 'fct_access_event', b: 728, a: 96, u: 's', m1: 'Data read', v1: ['182 GB', '13 GB'], how: 'Reprocess only the last 3 event_date partitions and anti-join on event_id, instead of rebuilding the fact table every night.' },
  { t: 'Small-file compaction', task: 'ingest_app_logs', b: 361, a: 164, u: 's', m1: 'Files per night', v1: ['9,840', '96'], how: 'Merge thousands of tiny log files into ~256 MB files on landing. Every reader after this opens 100× fewer files.' },
  { t: 'Watermark instead of full scan', task: 'stg_access_events', b: 211, a: 48, u: 's', m1: 'Rows scanned', v1: ['all history', '1 batch'], how: 'Keep the last processed batch in ops.watermarks and read only newer batches.' },
  { t: 'Partition pruning', task: 'query', b: 38.4, a: 2.1, u: 's', m1: 'Partitions read', v1: ['15 of 15', '3 of 15'], how: 'A 3-day dashboard query on event_date reads 3 partitions instead of all of them. Try EXPLAIN in the SQL workbench.' },
  { t: 'Sensor in reschedule mode', task: 'sense_ent_drops', b: 22, a: 0.3, u: ' worker-min', m1: 'On a late night', v1: ['slot blocked', 'slot free'], how: 'While waiting for a late file the sensor releases its worker between checks, so other tasks keep running.' },
  { t: 'Skip no-op SCD2 changes', task: 'dim_identity', b: L.S.stg_employee_changes.length, a: L.G.dim_identity.length, u: ' rows', m1: 'Versions avoided', v1: [String(noop), 'not stored'], how: 'Changes to untracked fields (such as location) do not open a new version. Hash comparison on the tracked columns finds real changes.' }]; }
RENDER.performance = () => {
  const R = STATE.runs.filter(r => r.kind === 'scheduled'); const lr = lastRun(); const s = runsStats();
  const unopt = R.reduce((a, r) => a + unoptCost(r.tasks), 0) / R.length; const unoptRun = unoptRuntime();
  const tasks = TASKS.map(t => { const ti = lr.tasks[t.id]; const sec = ti.segs.filter(g => g.st === 'running').reduce((a, g) => a + g.e - g.s, 0); return { t, sec, cost: sec * COST_PER_SEC, before: sec * (UNOPT[t.id] || 1) * COST_PER_SEC }; }).sort((a, b) => b.cost - a.cost);
  const tot = tasks.reduce((a, x) => a + x.cost, 0);
  const pts = R.map((r, i) => [i, r.end - secOf(RUN_START), r.cost]); const mx = Math.max(...pts.map(p => p[1])) * 1.1; const W = 560, H = 150;
  const line = pts.map(([i, d]) => `${(i / (pts.length - 1) * (W - 40) + 30).toFixed(1)},${(H - 20 - d / mx * (H - 40)).toFixed(1)}`).join(' ');
  const parts = STATE.W.batches.map(b => ({ d: b.d, n: STATE.W.logs.filter(x => x.event_date === b.d).length }));
  return `<div class="ph"><div><p class="eyebrow">Optimise</p><h1>Performance & cost</h1><p class="lede">What each optimisation saved, where the time and money go in a run, and how the data is partitioned. Runtimes and prices are modelled for this synthetic workload.</p></div></div>
  <div class="kpis k4">
    ${kpi('Runtime p50', dur(s.p50), `was ${dur(unoptRun)} before optimisation`, { tip: 'Runtime p50' })}
    ${kpi('Cost per run', money(s.cost), `was ${money(unopt)} · −${Math.round(100 - pct(s.cost, unopt))}%`, { tip: 'Cost per run' })}
    ${kpi('Monthly compute', money(s.cost * 30), `saves ${money((unopt - s.cost) * 30)} a month`, { tip: 'Monthly compute' })}
    ${kpi('Data read per run', '19 GB', 'was 236 GB', { tip: 'Data read per run' })}
  </div>
  ${panel('Optimisations, before and after', 'Optimisations', `<div class="opts">${OPTS().map(o => `<div class="opt" data-tipt="${esc(o.how)}" data-tiph="${esc(o.t)}"><div class="opt-h"><b>${esc(o.t)}</b><span class="mono mu">${esc(o.task)}</span></div>
    <div class="bar2"><span>Before</span><i class="b" style="width:100%"></i><em>${o.u === 's' ? dur(o.b).replace('s', o.b < 60 && o.b % 1 ? '' : 's') : fmt(o.b) + o.u}</em></div>
    <div class="bar2"><span>After</span><i class="a" style="width:${Math.max(2, pct(o.a, o.b))}%"></i><em>${o.u === 's' ? (o.a < 10 ? o.a + 's' : dur(o.a)) : fmt(o.a) + o.u}</em></div>
    <div class="opt-f"><span>${esc(o.m1)}</span><b>${esc(o.v1[0])} → ${esc(o.v1[1])}</b><span class="gain">−${Math.round(100 - pct(o.a, o.b))}%</span></div><p>${esc(o.how)}</p></div>`).join('')}</div>`, { sub: 'Measured on the same night\u2019s data before and after each change.' })}
  <div class="g2">
    ${panel('Runtime per night', 'Runtime per night', `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Runtime per nightly run"><line x1="30" x2="${W - 10}" y1="${H - 20}" y2="${H - 20}" class="ax"/><polyline class="ln1" points="${line}"/>${pts.map(([i, d], k) => `<circle class="pt${R[k].note ? ' w' : ''}" cx="${(i / (pts.length - 1) * (W - 40) + 30).toFixed(1)}" cy="${(H - 20 - d / mx * (H - 40)).toFixed(1)}" r="3.5"><title>${R[k].date}: ${dur(d)}</title></circle>`).join('')}${pts.filter((p, i) => i % 3 === 0).map(([i]) => `<text class="tk" x="${(i / (pts.length - 1) * (W - 40) + 30).toFixed(1)}" y="${H - 5}" text-anchor="middle">${R[i].date.slice(5)}</text>`).join('')}<text class="tk" x="4" y="${H - 20 - (H - 40) * (420 / mx)}">7m</text></svg><p class="note">Spikes are the late CRM file (5 Dec) and two retries. The sensor waited without holding a worker, so cost barely moved.</p>`)}
    ${panel('Where the money goes (last run)', 'Cost breakdown', `<div class="tw" tabindex="0" role="region" aria-label="Cost breakdown, scrollable"><table class="tbl"><thead><tr><th scope="col">Task</th><th scope="col" class="r">Task time</th><th scope="col" class="r">Cost</th><th scope="col">Share</th><th scope="col" class="r">Unoptimised</th></tr></thead><tbody>${tasks.slice(0, 8).map(x => `<tr><td class="mono">${esc(x.t.id)}</td><td class="r">${dur(x.sec)}</td><td class="r">$${x.cost.toFixed(3)}</td><td><span class="share"><i style="width:${pct(x.cost, tot)}%"></i></span>${Math.round(pct(x.cost, tot))}%</td><td class="r mu">$${x.before.toFixed(3)}</td></tr>`).join('')}</tbody></table></div><p class="note">Modelled at $${COST_PER_SEC} per task-second on a 4-vCPU warehouse slot.</p>`)}
  </div>
  ${panel('Partitions: bronze.app_access_events', 'Partitions', `<div class="parts">${parts.map(p => `<div class="part" data-tipt="${esc(`event_date=${p.d}: ${fmt(p.n)} rows in 1 compacted file (was ~${fmt(Math.round(p.n * 1.16))} tiny files)`)}"><i style="height:${pct(p.n, 760)}%"></i><span>${p.d.slice(8)}</span></div>`).join('')}</div><p class="note">One partition per event_date. Queries that filter on event_date read only the partitions they need.</p>`, { sub: 'Partition key event_date · clustered by app_id · 1 file per partition after compaction.' })}`;
};
// ----- serving dashboard -----
RENDER.dashboard = () => {
  const L = STATE.L, G = L.G, h = G.mart_access_hygiene; const lr = lastRun(); const en = G.dim_account.filter(a => a.status === 'enabled');
  const ids = G.dim_identity.filter(v => v.is_current && v.employment_status !== 'terminated').length;
  const mfaBase = en.filter(a => a.account_type !== 'service'); const mfaCov = pct(mfaBase.filter(a => a.mfa_enabled).length, mfaBase.length);
  const days = [...new Set(G.mart_access_daily.map(x => x.event_date))].sort().slice(-14);
  const agg = days.map(d => { const r = G.mart_access_daily.filter(x => x.event_date === d); return { d, ok: r.reduce((s, x) => s + x.logins - x.failed_logins, 0), fail: r.reduce((s, x) => s + x.failed_logins, 0), act: r.reduce((s, x) => s + x.active_accounts, 0) }; });
  const mx = Math.max(...agg.map(a => a.ok + a.fail));
  const byApp = G.dim_application.map(a => { const r = G.mart_access_daily.filter(x => x.app_id === a.app_id && days.includes(x.event_date)); const lo = r.reduce((s, x) => s + x.logins, 0), f = r.reduce((s, x) => s + x.failed_logins, 0); return { a, lo, f, rate: pct(f, lo) }; }).sort((x, y) => y.rate - x.rate);
  const depts = {}; h.forEach(x => { if (!x.department) return; const o = depts[x.department] || (depts[x.department] = { n: 0, d: 0, l: 0, m: 0 }); o.n++; o.d += x.is_dormant; o.l += x.is_leaver_with_access; o.m += x.mfa_missing; });
  const act = h.filter(x => x.is_leaver_with_access || (x.mfa_missing && x.account_type === 'admin') || (x.is_orphan && x.entitlements)).slice(0, 12);
  const why = x => [x.is_leaver_with_access && 'Leaver still enabled', x.mfa_missing && 'No MFA', x.is_orphan && 'No owner', x.is_dormant && 'Dormant'].filter(Boolean).join(' · ');
  return `<div class="ph"><div><p class="eyebrow">Serving · built only from gold</p><h1>Identity Access Analytics</h1><p class="lede">The product of the pipeline: the dashboard the access team opens every morning.</p></div></div>
  <div class="fresh" data-tip="Freshness badge">${ic('shield')}<span><b>Trusted · data through ${esc(L.M.asof)}</b> · published ${clk(lr.tasks.publish_dashboard.end)} by <span class="mono">${esc(lr.run_id)}</span> · ${lr.dq.pass}/14 tests passed · ${lr.quarantined} rows held back</span></div>
  <div class="kpis k6">
    ${kpi('Active identities', fmt(ids), 'current SCD2 versions', { tip: 'Active identities' })}
    ${kpi('Enabled accounts', fmt(en.length), `${fmt(G.dim_account.length)} in total`, { tip: 'Enabled accounts' })}
    ${kpi('MFA coverage', mfaCov.toFixed(1) + '%', 'enabled user & admin accounts', { tip: 'MFA coverage' })}
    ${kpi('Dormant accounts', h.filter(x => x.is_dormant).length, 'no sign-in for 30+ days', { tip: 'Dormant accounts' })}
    ${kpi('Orphan accounts', h.filter(x => x.is_orphan).length, 'no matching person', { tip: 'Orphan accounts' })}
    ${kpi('Leavers still enabled', h.filter(x => x.is_leaver_with_access).length, 'terminated in HR', { tip: 'Leavers with access', cls: 'bad' })}
  </div>
  <div class="g2">
    ${panel('Sign-ins per day', 'Sign-ins per day', `<div class="bars" role="img" aria-label="Sign-ins per day">${agg.map(a => `<div class="bc" data-tipt="${esc(`${a.d}: ${fmt(a.ok)} successful, ${fmt(a.fail)} failed sign-ins`)}"><div class="bcb"><i class="f" style="height:${pct(a.fail, mx)}%"></i><i class="o" style="height:${pct(a.ok, mx)}%"></i></div><span>${a.d.slice(8)}</span></div>`).join('')}</div><div class="hb-l"><span><i class="sw ok"></i>Successful</span><span><i class="sw fl"></i>Failed</span></div>`, { sub: 'From gold.mart_access_daily, last 14 days.' })}
    ${panel('Failed sign-in rate by application', 'Failed sign-in rate', `<div class="hbar">${byApp.map(x => `<div class="hr" data-tipt="${esc(`${x.a.app_name}: ${fmt(x.f)} failed of ${fmt(x.lo)} sign-ins`)}"><span>${esc(x.a.app_name)}</span><i><b style="width:${pct(x.rate, 12)}%"></b></i><em>${x.rate.toFixed(1)}%</em></div>`).join('')}</div>`, { sub: 'Failed ÷ all sign-ins, 14 days.' })}
  </div>
  <div class="g2">
    ${panel('Hygiene by department', 'Hygiene by department', rowsTable(Object.entries(depts).sort().map(([d, o]) => ({ department: d, accounts: o.n, dormant: o.d, leavers_enabled: o.l, no_mfa: o.m })), ['department', 'accounts', 'dormant', 'leavers_enabled', 'no_mfa'], { label: 'Hygiene by department' }))}
    ${panel('Accounts needing action', 'Accounts needing action', rowsTable(act.map(x => ({ account: x.account_id, username: x.username, type: x.account_type, issue: why(x), entitlements: x.entitlements })), ['account', 'username', 'type', 'issue', 'entitlements'], { label: 'Accounts needing action' }), { sub: 'Leavers still enabled, admins without MFA and orphans that still hold permissions.' })}
  </div>`;
};
// ----- for managers -----
RENDER.managers = () => `<div class="ph"><div><p class="eyebrow">Plain English</p><h1>For managers</h1><p class="lede">What this pipeline does for the business, in five minutes and without jargon.</p></div></div>
  <div class="mg">
    ${[['What it is', 'Every night, four systems hand over their data: HR (who works here), the directory (who has an account), eight applications (who signed in and what they did) and three critical apps (who holds which permission). Pipeline Lab cleans that data, checks it, joins it into one consistent picture and publishes a dashboard before people arrive at work.'],
      ['Why it matters', 'Access decisions, audits and security alerts are only as good as the data behind them. A leaver who still has an account, or a dashboard that silently shows yesterday\u2019s numbers, is a real risk. This pipeline is built so that wrong data is stopped, not published.'],
      ['When something breaks', 'Files arrive late, suppliers change their formats, systems send the same data twice. Instead of failing at 2 a.m. or publishing wrong numbers, the pipeline waits for late files, holds suspicious batches until someone approves them, removes duplicates and keeps bad rows aside with a reason. The Fault lab lets you cause each of these problems and watch it being handled.'],
      ['What “trusted” means here', 'The dashboard is only switched to new data after 14 automatic checks pass: nothing missing, nothing duplicated, every record linked to a real account, every person with exactly one current record, and every source on time. If a check fails, the previous trusted version stays up.'],
      ['History you can rely on', 'When someone changes department, the old record is kept with dates. Reports about last month show people as they were last month. This is called a “slowly changing dimension, type 2”.'],
      ['Cost and speed', `A nightly run takes about ${dur(runsStats().p50)} and costs about ${money(runsStats().cost)} in compute, around ${money(runsStats().cost * 30)} a month. Reading only what changed, compacting small files and not holding workers while waiting cut the cost by roughly two thirds.`],
      ['What is real and what is simulated', 'All people, accounts and events are synthetic. The cleaning and modelling SQL is real: the SQL workbench runs it in your browser with DuckDB and checks that its results match what the screens show. Run times and prices are modelled.']].map(([t, b]) => `<section class="mg-c" aria-labelledby="mg-${t.replace(/\W+/g, '')}" data-tipt="${esc(b.slice(0, 120))}…" data-tiph="${esc(t)}"><h2 id="mg-${t.replace(/\W+/g, '')}">${esc(t)}</h2><p>${esc(b)}</p></section>`).join('')}
    <section class="mg-c mg-skills" aria-labelledby="mg-skills"><h2 id="mg-skills">Skills this demonstrates</h2><ul>${['Medallion architecture: bronze, silver, gold', 'Orchestration: DAGs, sensors, retries, SLAs', 'Incremental loads, watermarks and CDC', 'Schema contracts and drift handling', 'Data-quality tests with quarantine', 'Dimensional modelling, star schema, SCD type 2', 'Column-level lineage', 'Partitioning, compaction and cost optimisation', 'Identity and access data: HR, directory, entitlements, hygiene'].map(s => `<li>${ic('check')}${esc(s)}</li>`).join('')}</ul></section>
  </div>`;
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
/* ---------- SQL workbench: DuckDB-WASM rebuilds every layer from bronze with the pipeline SQL ---------- */
const DUCK_VER = '1.29.0';
const DUCK = { state: 'idle', db: null, conn: null, built: -1, ver: 0, log: [], parity: null, loadMs: 0, buildMs: 0, err: '', counts: [] };
function duckInvalidate() { DUCK.ver++; }
const PRESETS = [
  { id: 'tonight', name: 'Latest night by app', q: `-- the newest day in the serving mart\nSELECT event_date, app_id, events, logins, failed_logins, active_accounts\nFROM gold.mart_access_daily\nWHERE event_date = (SELECT max(event_date) FROM gold.mart_access_daily)\nORDER BY events DESC;` },
  { id: 'layers', name: 'Tables per layer', q: `SELECT schema_name AS layer, table_name, estimated_size AS rows\nFROM duckdb_tables()\nORDER BY CASE schema_name WHEN 'bronze' THEN 1 WHEN 'silver' THEN 2 WHEN 'gold' THEN 3 ELSE 4 END, table_name;` },
  { id: 'star', name: 'Star schema join', q: `-- sign-ins per department at the time of the event (point-in-time SCD2 join)\nSELECT i.department, ap.app_name, count(*) AS sign_ins,\n       count(*) FILTER (WHERE f.result = 'fail') AS failed\nFROM gold.fct_access_event f\nJOIN gold.dim_identity i ON i.identity_sk = f.identity_sk\nJOIN gold.dim_application ap ON ap.app_id = f.app_id\nWHERE f.action = 'login'\nGROUP BY ALL\nORDER BY sign_ins DESC\nLIMIT 20;` },
  { id: 'scd2', name: 'SCD2 history', q: `SELECT employee_id, full_name, department, job_title, employment_status,\n       valid_from, valid_to, is_current\nFROM gold.dim_identity\nWHERE employee_id IN (\n  SELECT employee_id FROM gold.dim_identity GROUP BY 1 ORDER BY count(*) DESC, 1 LIMIT 3)\nORDER BY employee_id, valid_from;` },
  { id: 'quarantine', name: 'Quarantine by reason', q: `SELECT reason, dq_test, source_model, count(*) AS rows, max(batch_id) AS latest_batch\nFROM quarantine.rows\nGROUP BY ALL\nORDER BY rows DESC;` },
  { id: 'leavers', name: 'Leavers still enabled', q: `SELECT h.account_id, h.username, h.account_type, h.department, h.entitlements, h.last_logon\nFROM gold.mart_access_hygiene h\nWHERE h.is_leaver_with_access\nORDER BY h.entitlements DESC;` },
  { id: 'cdc', name: 'CDC: changes per night', q: `SELECT _batch_id, count(*) AS events,\n       count(*) FILTER (WHERE op = 'I') AS inserts,\n       count(*) FILTER (WHERE op = 'U') AS updates,\n       min(lsn) AS first_lsn, max(lsn) AS last_lsn\nFROM bronze.hr_employees_cdc\nGROUP BY 1 ORDER BY 1 DESC;` },
  { id: 'pushdown', name: 'Filter pushdown (EXPLAIN)', q: `-- the event_date filter is pushed into the scan, so only matching row groups are read\nEXPLAIN ANALYZE\nSELECT app_id, count(*) FROM gold.fct_access_event\nWHERE event_date >= DATE '2026-12-08'\nGROUP BY 1;` },
  { id: 'runs', name: 'Run history & cost', q: `SELECT run_id, kind, duration_s, task_seconds, round(cost_usd, 3) AS cost_usd, quarantined, note\nFROM ops.runs ORDER BY run_id DESC;` },
  { id: 'parity', name: 'Parity: SQL vs screens', q: PARITY_SQL }
];
async function duckInit() {
  if (DUCK.state === 'ready' || DUCK.state === 'loading') return DUCK.ready;
  DUCK.state = 'loading'; duckStatus();
  DUCK.ready = (async () => {
    try {
      const t0 = performance.now();
      const duckdb = await import(`https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCK_VER}/+esm`);
      const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
      const wurl = URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }));
      const worker = new Worker(wurl); const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
      await db.instantiate(bundle.mainModule, bundle.pthreadWorker); URL.revokeObjectURL(wurl);
      DUCK.db = db; DUCK.conn = await db.connect(); DUCK.loadMs = performance.now() - t0; DUCK.state = 'ready';
    } catch (e) { DUCK.state = 'err'; DUCK.err = String(e && e.message || e); console.warn('DuckDB failed to load:', DUCK.err); }
    duckStatus();
  })();
  return DUCK.ready;
}
async function duckBuild(force) {
  await duckInit(); if (DUCK.state !== 'ready') return;
  if (DUCK.built === DUCK.ver && !force) return; DUCK.building = true; duckStatus();
  const c = DUCK.conn, t0 = performance.now(); DUCK.log = [];
  for (const s of ['bronze', 'silver', 'gold', 'quarantine', 'ops']) await c.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
  await c.query('CREATE SCHEMA bronze');
  const csv = bronzeCSVs(STATE.W);
  for (const [t, txt] of Object.entries(csv)) { await DUCK.db.registerFileText(t + '.csv', txt); const a = performance.now(); await c.query(bronzeLoadSQL(t)); DUCK.log.push(['bronze.' + t, 'load CSV', performance.now() - a]); }
  for (const s of pipelineStatements()) { const a = performance.now(); await c.query(s); const m = s.match(/(?:TABLE|VIEW|INTO)\s+(?:IF NOT EXISTS\s+)?(?:OR REPLACE\s+)?([a-z_]+\.[a-z_]+)/i); DUCK.log.push([m ? m[1] : s.slice(0, 30), s.trim().split(/\s+/).slice(0, 2).join(' ').replace(/\(.*$/, ''), performance.now() - a]); }
  // ops tables from the orchestrator state
  const runs = STATE.runs.map(r => ({ run_id: r.run_id, kind: r.kind, logical_date: r.logical_date, duration_s: r.end - secOf(RUN_START), task_seconds: r.sec, cost_usd: +r.cost.toFixed(4), quarantined: r.quarantined, tests_passed: r.dq.pass, note: r.note || '' }));
  const tr = []; STATE.runs.forEach(r => TASKS.forEach(t => { const ti = r.tasks[t.id]; tr.push({ run_id: r.run_id, task_id: t.id, layer: t.layer, state: ti.state, tries: ti.tries, started: '2026-' + r.date.slice(5) + ' ' + clk(ti.start), ended: '2026-' + r.date.slice(5) + ' ' + clk(ti.end), duration_s: ti.end - ti.start }); }));
  await DUCK.db.registerFileText('ops_runs.csv', toCSV(runs, Object.keys(runs[0]))); await DUCK.db.registerFileText('ops_task_runs.csv', toCSV(tr, Object.keys(tr[0])));
  await c.query(`CREATE OR REPLACE TABLE ops.runs AS SELECT * FROM read_csv('ops_runs.csv', header = true, auto_detect = true)`); await c.query(`CREATE OR REPLACE TABLE ops.task_runs AS SELECT * FROM read_csv('ops_task_runs.csv', header = true, auto_detect = true)`);
  DUCK.buildMs = performance.now() - t0;
  const p = (await c.query(PARITY_SQL)).toArray(); const js = parityJS(STATE.L);
  DUCK.parity = p.map(r => ({ t: r.t, sql: Number(r.n), js: js[r.t] })); DUCK.built = DUCK.ver; DUCK.building = false;
  DUCK.counts = (await c.query(`SELECT schema_name AS s, table_name AS t, estimated_size AS n FROM duckdb_tables() ORDER BY 1, 2`)).toArray().map(r => ({ s: r.s, t: r.t, n: Number(r.n) }));
  duckStatus();
}
async function duckIdem() { // re-run every model and re-check parity
  const c = DUCK.conn; const t0 = performance.now(); for (const s of pipelineStatements()) await c.query(s);
  const p = (await c.query(PARITY_SQL)).toArray(); const js = parityJS(STATE.L); DUCK.parity = p.map(r => ({ t: r.t, sql: Number(r.n), js: js[r.t] })); DUCK.idem = performance.now() - t0; duckStatus();
}
function duckStatus() {
  const el = $('#dbStat'); if (el) { el.className = 'dbstat ' + (DUCK.state === 'ready' && !DUCK.building ? 'ok' : DUCK.state === 'err' ? 'err' : 'ld'); el.innerHTML = `<i></i><span>${DUCK.state === 'err' ? 'DuckDB-WASM could not load: ' + esc(DUCK.err) : DUCK.state === 'loading' ? 'Loading DuckDB-WASM…' : DUCK.building ? 'Building every layer from bronze with the pipeline SQL…' : DUCK.state === 'ready' ? `DuckDB-WASM ${DUCK_VER} · pipeline rebuilt in ${(DUCK.buildMs / 1000).toFixed(1)} s · ${DUCK.log.length} statements` : 'Idle'}</span>${DUCK.state === 'err' ? '<button class="btn xs" type="button" id="dbRetry">Retry</button>' : ''}`; }
  const pr = $('#parity'); if (pr && DUCK.parity) { const ok = DUCK.parity.filter(x => x.sql === x.js).length; pr.innerHTML = `<div class="par-h ${ok === DUCK.parity.length ? 'ok' : 'bad'}">${ic(ok === DUCK.parity.length ? 'check' : 'warn')}<b>${ok} of ${DUCK.parity.length} checks match</b><span>the SQL rebuild equals what the screens show${DUCK.idem ? ` · re-run in ${(DUCK.idem / 1000).toFixed(1)} s changed nothing (idempotent)` : ''}</span></div><div class="tw" tabindex="0" role="region" aria-label="Parity checks, scrollable"><table class="tbl"><thead><tr><th scope="col">Check</th><th scope="col" class="r">DuckDB SQL</th><th scope="col" class="r">Screens</th><th scope="col"><span class="sr">Match</span></th></tr></thead><tbody>${DUCK.parity.map(x => `<tr><td class="mono">${esc(x.t)}</td><td class="r">${fmt(x.sql)}</td><td class="r">${fmt(x.js)}</td><td>${x.sql === x.js ? '<span class="st st-success">match</span>' : '<span class="st st-failed">differs</span>'}</td></tr>`).join('')}</tbody></table></div><button class="btn sm" type="button" id="idemBtn">${ic('replay')}Run the whole pipeline again</button>`; }
  const sb = $('#schemaTree'); if (sb && DUCK.counts.length) { const g = {}; DUCK.counts.forEach(r => (g[r.s] = g[r.s] || []).push(r)); sb.innerHTML = ['bronze', 'silver', 'gold', 'quarantine', 'ops'].filter(s => g[s]).map(s => `<div class="tl-g"><div class="tl-h"><i class="ld l-${s === 'quarantine' ? 'q' : s === 'ops' ? 'check' : s}"></i>${s}</div>${g[s].map(r => `<button type="button" class="tl-i" data-tbl="${s}.${r.t}"><span>${esc(r.t)}</span><small>${fmt(r.n)}</small></button>`).join('')}</div>`).join(''); }
  const bl = $('#buildLog'); if (bl && DUCK.log.length) bl.innerHTML = DUCK.log.map(([t, k, ms]) => `<div class="ll info"><span class="lt">${ms.toFixed(0)} ms</span><span class="lv">${esc(k.toUpperCase().slice(0, 6))}</span><span class="lm mono">${esc(t)}</span></div>`).join('');
  const rb = $('#sqlRun'); if (rb) rb.disabled = !(DUCK.state === 'ready' && !DUCK.building);
}
const SQL_KWS = new Set('select from where join left right inner outer full cross on using group by order having limit offset with as and or not in is null like between case when then else end distinct union all exists filter over partition desc asc date timestamp interval true false cast create replace table view insert into values update delete qualify window explain analyze if schema primary key merge matched set'.split(' '));
const SQL_FNS = new Set('count sum avg min max round coalesce nullif date_diff lower upper trim row_number lag lead md5 concat_ws regexp_full_match max_by dayname dayofweek strftime range read_csv read_json now duckdb_tables'.split(' '));
function hl(t) { return t.replace(/(--[^\n]*)|('(?:[^']|'')*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z_0-9]*)|([&<>"])/g, (m, c, st, n, w, x) => { if (c) return `<i class="c">${esc(c)}</i>`; if (st) return `<i class="s">${esc(st)}</i>`; if (n) return `<i class="n">${n}</i>`; if (w) { const l = w.toLowerCase(); return SQL_KWS.has(l) ? `<b>${w}</b>` : SQL_FNS.has(l) ? `<i class="f">${w}</i>` : w; } return esc(x); }); }
function cellOut(v, type) { if (v == null) return null; const ty = String(type); if (/^Date/.test(ty)) return new Date(Number(v)).toISOString().slice(0, 10); if (/^Timestamp/.test(ty)) return new Date(Number(v)).toISOString().slice(0, 19).replace('T', ' '); if (typeof v === 'bigint') return v.toString(); if (typeof v === 'number' && !Number.isInteger(v)) return String(Math.round(v * 1000) / 1000); return String(v); }
async function runSQL() {
  const ta = $('#sqlTa'); if (!ta) return; STATE.sql = ta.value; const res = $('#sqlRes'), meta = $('#sqlMeta');
  await duckBuild(); if (DUCK.state !== 'ready') return;
  try {
    const t0 = performance.now(); const r = await DUCK.conn.query(ta.value.trim().replace(/;\s*$/, '')); const ms = performance.now() - t0;
    const f = r.schema.fields; const all = r.toArray(); const show = all.slice(0, 300);
    STATE.sqlLast = { cols: f.map(x => x.name), rows: all.map(row => f.map(x => cellOut(row[x.name], x.type))) };
    meta.innerHTML = `<b>${fmt(all.length)}</b> row${all.length === 1 ? '' : 's'} · ${ms.toFixed(0)} ms${all.length > 300 ? ' · showing 300' : ''}`;
    const explain = f.length === 2 && f[0].name === 'explain_key';
    res.innerHTML = explain ? `<pre class="plan">${esc(all.map(x => x.explain_value).join('\n'))}</pre>` : all.length ? `<table class="tbl mono-t"><thead><tr>${f.map(x => `<th scope="col">${esc(x.name)}</th>`).join('')}</tr></thead><tbody>${show.map(row => `<tr>${f.map(x => { const v = cellOut(row[x.name], x.type); return `<td>${v == null ? '<i class="nul">NULL</i>' : esc(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table>` : '<p class="mu pad">The query ran and returned no rows.</p>';
    res.dataset.ok = '1'; res.dataset.rows = all.length; $('#sqlCsv').disabled = !all.length;
  } catch (e) { meta.textContent = 'Error'; res.innerHTML = `<div class="sqlerr">${esc(e.message || e)}</div>`; res.dataset.ok = '0'; }
}
RENDER.sql = () => {
  if (!STATE.sql) STATE.sql = PRESETS[0].q;
  return `<div class="ph"><div><p class="eyebrow">Explore</p><h1>SQL workbench</h1><p class="lede">DuckDB runs in your browser. It loads the bronze tables, runs every model\u2019s SQL in DAG order to rebuild silver, gold and quarantine, and checks the result against the screens.</p></div></div>
  <div id="dbStat" class="dbstat ld" data-tip="DuckDB status" role="status"><i></i><span>Idle</span></div>
  <div class="wb">
    <aside class="wb-side" data-tip="Schema browser"><h2 class="h3">Tables</h2><div id="schemaTree" class="tlist"><p class="mu small">Loads with DuckDB…</p></div></aside>
    <div class="wb-main">
      <div class="presets" role="group" aria-label="Example queries" data-tip="Example queries">${PRESETS.map(p => `<button type="button" class="chip" data-preset="${p.id}">${esc(p.name)}</button>`).join('')}</div>
      <div class="ed" data-tip="SQL editor"><pre id="sqlHl" aria-hidden="true"></pre><textarea id="sqlTa" spellcheck="false" aria-label="SQL query">${esc(STATE.sql)}</textarea></div>
      <div class="ed-bar"><button class="btn pri" type="button" id="sqlRun" disabled>${ic('play')}Run <kbd>Ctrl ↵</kbd></button><button class="btn" type="button" id="sqlCsv" disabled>${ic('dl')}CSV</button><span id="sqlMeta" class="mu" aria-live="polite"></span></div>
      <div id="sqlRes" class="tw res" tabindex="0" role="region" aria-label="Query results, scrollable"><p class="mu pad">Results appear here.</p></div>
    </div></div>
  <div class="g2">
    ${panel('Parity check', 'Parity check', '<div id="parity"><p class="mu">Runs after DuckDB has rebuilt the pipeline.</p></div>', { sub: 'Row counts and business figures from the SQL rebuild, next to what the screens show.' })}
    ${panel('Build log', 'Build log', '<div id="buildLog" class="logs short" tabindex="0" role="log" aria-label="Build log"></div>', { sub: 'Every statement DuckDB ran to rebuild the layers, with its time.' })}
  </div>`;
};
function sqlHL() { const ta = $('#sqlTa'), pre = $('#sqlHl'); if (!ta || !pre) return; pre.innerHTML = hl(ta.value) + '\n'; pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; }
RENDER.sql_after = () => {
  const v = $('#view'); const ta = $('#sqlTa'); sqlHL(); ta.addEventListener('input', sqlHL); ta.addEventListener('scroll', sqlHL);
  ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSQL(); } });
  v.addEventListener('click', e => {
    const p = e.target.closest('[data-preset]'); if (p) { ta.value = PRESETS.find(x => x.id === p.dataset.preset).q; sqlHL(); $$('[data-preset]', v).forEach(x => x.classList.toggle('on', x === p)); runSQL(); return; }
    const t = e.target.closest('[data-tbl]'); if (t) { ta.value = `SELECT *\nFROM ${t.dataset.tbl}\nLIMIT 100;`; sqlHL(); runSQL(); return; }
    if (e.target.closest('#sqlRun')) { runSQL(); return; }
    if (e.target.closest('#idemBtn')) { duckIdem(); return; }
    if (e.target.closest('#dbRetry')) { DUCK.state = 'idle'; duckBuild().then(runSQL); return; }
    if (e.target.closest('#sqlCsv') && STATE.sqlLast) { const s = toCSV(STATE.sqlLast.rows.map(r => Object.fromEntries(r.map((x, i) => [STATE.sqlLast.cols[i], x]))), STATE.sqlLast.cols); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = 'pipeline_lab_query.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  });
  duckStatus(); duckBuild().then(() => { if (DUCK.state === 'ready') runSQL(); });
};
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
