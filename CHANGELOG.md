# Changelog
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
