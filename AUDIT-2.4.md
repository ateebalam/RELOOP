# ReLoop 2.4 source audit (before changes)
Branch feature/reparts-2-2-unified, commit 99d8c5e. Existing tests on this commit: ReParts/DataSafe 27, main 24, persistence 12, data check clean.

## Deployments
The two Vercel links could not be opened from the audit environment, so they were compared through Git history.
- Commits 57f75bc and b96478c (27 Dec, 15:10 and 15:14) have no datasafe.js file and no script tag for it.
- Commit 99d8c5e (15:44) has both.
A deployment without the script was therefore most likely built from one of the earlier commits. This is an inference: check the commit shown on each deployment in Vercel.

## Findings
| # | Area | Finding |
|---|------|---------|
| 1 | ReParts | Only `smartphone` is treated as researched. Every other category stops at "not yet researched", with no manufacturer, model or condition step. This matches the data (component records exist for smartphones only), but the workflow is a dead end. |
| 2 | ReParts | Component cards lack reported condition, compatibility status and verification wording. |
| 3 | DataSafe | No search button. Results redraw on every change. No validation, loading or no-match flow. |
| 4 | DataSafe | Videos are filtered by brand only, so iFixit battery replacement videos appear under "Watch first" for data erasure. |
| 5 | DataSafe | The Microsoft Surface guide matches every Windows laptop brand. |
| 6 | DataSafe | Exact-model guides (OnePlus 8, Redmi 13C) show for every model of that brand. |
| 7 | DataSafe | Choosing a drive type hides the computer's own operating system guides. |
| 8 | DataSafe | Condition has one access question. The handover record is a read-only blank template. |
| 9 | Navigation | No mobile menu: the header wraps onto three rows at 360px. |
| 10 | Deployment | A missing script would break page rendering with no message, because app.js calls window.DataSafe directly. |

## Checked and working
All data files referenced by the scripts exist. ReParts and DataSafe already load the same taxonomy (data/intel/categories.json, 34 IDs). data/reparts/categories.json is an older 5-item list that the app loads but then replaces. The assessment, saved history, checklists and directory pass their tests.

# Second pass: functional repair and data integration

## Confirmed problems and fixes
| # | Problem found | Fix |
|---|---------------|-----|
| 1 | ReParts was still tied to smartphones | Driven by the device database and category part lists |
| 2 | Compatibility research was not used | Shown on each result and part card |
| 3 | No comparison of repair, resale and recycling prices | Five-way comparison with sources and dates |
| 4 | The app read only the older five-device data | Reads data/v24 |
| 5 | DataSafe used its own hardcoded routes | Uses datasafe_condition_matrix.json |
| 6 | An official Samsung reset video was hidden because "mail-in repair" matched the repair filter | Filter fixed |
| 7 | Handover record was thin | Ten explained fields, seven results |
| 8 | Missing-model link was easy to miss | Own page, linked from ReParts, DataSafe, assessment and footer |
| 9 | Earnings, authorship and prototype wording was visible | Removed |
| 10 | Google and Google Pixel appeared as two brands | Merged |

## Data
44 unified device records. 14 more models have prices or compatibility rows but no device record.
`scripts/validate_24.py`: 0 errors, 66 warnings (7 source addresses are not https; 59 records name a model with no device record).

## Research gaps
- No completed-sale prices. Resale and repair prices exist for only some models.
- Most part numbers were not found.
- No Kobo guide. No data-erasure videos for Windows laptops or Macs.
- The condition matrix was written for smartphones; other devices are labelled accordingly.
- iQOO and Lava guides were not found; the Micromax guide is out of date.
- Video candidates checked and not added: Dell "How to Reset Windows 11" (demonstrates keeping files, which does not erase them);
  Apple "How to erase and reset your Mac to factory settings" (youtube.com/watch?v=5ZK3KD3hmiI; channel not confirmed).

## Not tested
External source links, web fonts, video thumbnails, the map, a Vercel deployment and a real print dialog.
