# Bugs fixed
| Bug | Steps | Before | After | Cause | Severity |
|---|---|---|---|---|---|
| Contradictory conditions accepted | DataSafe: Cannot power on + screen or touch fault | Result produced | Rejected with reason | Missing rule | High |
| Contradictory conditions accepted | Fully working + blank screen or restart fault | Result produced | Rejected | Extra options skipped | High |
| Invalid PIN accepted | Directory: enter 12 | Used as text filter | Asks for 6 digits | No validation | Medium |
| Silent PIN widening | Directory: enter 110096 | Other PINs shown unexplained | Says so, not sorted by distance | 3-digit prefix match | Medium |
