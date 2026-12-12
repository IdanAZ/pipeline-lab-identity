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
