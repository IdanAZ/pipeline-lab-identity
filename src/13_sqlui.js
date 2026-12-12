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
