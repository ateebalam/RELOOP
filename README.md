# ReLoop
ReLoop helps people decide what to do with old electronics: repair, reuse, resell, donate or recycle, and how to remove their data first.

## Features
- Assessment by device, brand, model, condition and safety, with one suggested route, reasons and a checklist.
- ReParts: find a model, check which parts may be reusable, see compatibility research, and compare five options with recorded prices or your own quotations.
- DataSafe: a data-removal method for the device and its condition, manufacturer instructions, videos and a handover record.
- Delhi NCR service directory with search and filters.
- "Can’t find your device?" request, which the user sends as a GitHub issue, copy or download.

## Technology
HTML, CSS, JavaScript and JSON. No backend or build step. Answers and records stay in the browser.

## Structure
| Path | Purpose |
|------|---------|
| `index.html`, `styles.css` | Page and styling |
| `app.js`, `flow.js`, `directory.js` | Assessment, brand and model steps, directory |
| `reparts.js`, `reparts-engine.js`, `pricing.js` | ReParts and price comparison |
| `datasafe.js`, `record.js`, `missing.js` | DataSafe, handover record, missing-device request |
| `taxonomy.js` | Shared categories and model matching |
| `data/research_2_4/` | Research files as supplied |
| `data/v24/` | What the app reads, built by `scripts/import_24.py` |
| `tests/` | Checks |

## Run locally
    python3 -m http.server 8000
Open `http://localhost:8000`. Opening `index.html` directly from disk does not work, because the data files are loaded over HTTP.

## Update the research data
Edit the files in `data/research_2_4/`, then run:

    python3 scripts/import_24.py
    python3 scripts/validate_24.py

## Tests
Install Playwright once (`pip install playwright`, then `playwright install chromium`):

    python3 tests/v24.py
    python3 tests/run.py
    python3 tests/persistence.py
    python3 tests/reparts.py
    python3 tests/data_check.py

## Preview deployment
In Vercel, deploy the branch `feature/reparts-2-2-unified` as a preview. Pushing to the branch creates a preview when the repository is connected. Do not promote it to production without review.

## Limitations
- Prices are recorded quotes, estimates and asking prices with dates. They are not offers or completed sales.
- Component results come from what the user reports. Nothing is tested.
- Directory listings are not necessarily verified or operating. Contact the provider first.

See `AUDIT-2.4.md` for data counts and known gaps.
