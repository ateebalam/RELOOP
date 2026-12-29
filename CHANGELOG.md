# Changelog
## 2.4.1
- One device database (data/v24) from the supplied 2.4 research, used by the assessment, ReParts and DataSafe.
- ReParts: data-driven for every category with a component list, exact model and model-number search, compatibility records, five-way price comparison, your own quotations.
- DataSafe: method chosen from the supplied condition matrix, video filters, ten-field handover record with print, copy and download.
- "Can't find your device?" page. Nothing is sent automatically.
- Removed earnings, authorship, student and prototype wording from the site and README.
- New scripts/import_24.py, scripts/validate_24.py and tests/v24.py.
- Not done: new videos, per-part images.
## 2.4
- ReParts: all 34 categories grouped, model search, storage types, general checklist for unresearched categories, fuller component cards.
- DataSafe: three-step form, search button with validation, six routes, filtered video list, saved handover record.
- Mobile menu, loading states, subtle motion, shared taxonomy.js.
- Not done: new research, link checks, model-level data beyond the existing smartphones.

## 2.3
- 34 categories, guided DataSafe with guides and videos, INR prices and repair guides in ReParts (research imported by scripts/import_23.py, not re-verified).
- Not done: unified IDs in the app, per-part images and numbers, provider matching by part.

## 2.2 integration
- Shared device IDs (data/master_devices.json), part status and grades, option comparison, net calculator, copyable enquiry, DataSafe page.
- Not done: new device or company research, provider accounts, quotations, transactions.
- ReParts combined with the Delhi directory branch. Phase 0 audit in AUDIT.md.

## ReParts, phases 1 to 3 (smartphones)
- CSV import with validation, device selection and component classification. No buyers, offers or values yet.

## Persistence and directory fixes
- Completed results saved (up to five); separate continue, view and new actions.
- Delhi NCR default, five cards at a time, details folded, research notes hidden, research date label.
- Resale and donation moved to a guidance section; mobile shows search before map; README rewritten.

## 2.1 research data
- New data/db collections built by scripts/import.py from the research files in data/raw.
- Directory shows verification status, confidence, notes and pickup status; Samsung centres in Delhi under Repair.
- Data security guidance by device condition; more brands and Samsung models.
- Not done: new device categories (headphones, speakers, gaming, monitors, printers); official erase links for most brands.

## Decision engine and refresh update
- Refresh and fresh loads open Home; the last assessment can be resumed from Home.
- New questions: repairability and what you want to happen.
- Unsuitable routes are blocked (unsafe battery, unusable device). Unknown details mark the result as provisional.
- Results lead with one option, then alternatives and reasons against the others.
- Directory: status filter, duplicate and malformed record handling.
## Limitations
- All provider records are pending verification. No confirmed accepted devices.
- No repair shop, resale or donation listings.
- Decision rules are design assumptions, not validated.

## Phase 2.1
- Each pathway opens its own tab with device and PIN prefilled; refurbishers separated from repair.
- Pending listings stay under Pending when a device is selected.
- Model information status, JSON format checks, failing tests exit non-zero.
