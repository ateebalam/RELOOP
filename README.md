# ReLoop
A student prototype from Jamia Millia Islamia that helps people decide what to do with old electronics.

## Problem
Unused devices pile up because people are unsure whether to repair, reuse, resell, donate or recycle them, and where to go.

## Features
- Assessment by device, brand, model, condition and safety.
- One suggested route with reasons, alternatives and a checklist.
- Saved results and checklist ticks in your browser.
- A Delhi NCR directory with search, filters and resale and donation guidance.

## How it works
Rule-based scoring ranks five routes. Unsafe or unsuitable routes are blocked. Scores are design assumptions, not measurements. The directory reads JSON files in `data/db/` and shows NCR listings by default.

## Technology
HTML, CSS, JavaScript and JSON. No backend or build step.

## Structure
- `index.html`, `styles.css`: page and styling
- `app.js`, `flow.js`, `directory.js`: assessment, brand/model and guidance, directory
- `data/`: datasets (`raw/` research input, `db/` what the app reads)
- `scripts/import.py`: rebuilds `data/db/`
- `tests/`: checks

## Live prototype
https://roaring-dolphin-e32a67.netlify.app/#home

## Run locally
`python3 -m http.server 8000`, then open `http://localhost:8000`.
Tests need Playwright (`pip install playwright`, then `playwright install chromium`):
`python3 tests/run.py`, `python3 tests/persistence.py`, `python3 tests/data_check.py`.

## Contributing
Work on a branch, run the tests and open a pull request. Include a source and date with any provider change.

## Limitations
- **Listings are not necessarily verified, operating or accepting your device.** Contact the provider first.
- Records come from research datasets and published lists, some old or third-party.
- A research date is not a verification date.
- No pickup, booking or payment. Results stay in one browser (up to five completed).
- The map is a regional overview without provider pins.

## ReParts (early)
Preliminary component assessment for a few smartphones. Rebuild data with `python3 scripts/import_reparts.py`; to add devices, extend the CSVs in `data/reparts/raw/`. Records are only partly verified.

See `AUDIT.md` for current data counts and known gaps.

Run `python3 scripts/build_master.py` after changing any device list.
