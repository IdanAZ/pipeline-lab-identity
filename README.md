# Pipeline Lab — identity-access data platform (portfolio demo)

Static site in `site/` (no backend). Synthetic data only; the company "Kestrel Freight" is fictional.

- Build: `./build.sh` (concatenates `src/*.js` → `site/app.js`)
- Serve locally: `cd site && python3 -m http.server 8641`
- Verify: `node test/verify.mjs` → `test/verify_result.txt` (views, axe at 1440 + 390, tooltips, DAG, lineage, DuckDB parity, all lab scenarios, overflow, console)
- Screenshots: `node test/finalshots.mjs` → `screenshots/`

Live demo: https://pipeline-lab-identity.pages.dev/

DuckDB-WASM 1.29.0 is loaded on demand from jsDelivr (the wasm is ~36 MB, too big to vendor). Fonts: Geist (OFL), self-hosted.
