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
