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
