# Failures and blocked tests
Steps: run `python3 tests/e2e.py`.

| Area | Test | Result | Note |
|---|---|---|---|
| Data | component_prices: device references | FAIL | 55 of 110 rows have no device record |
| Data | component_resale_prices: device references | FAIL | 23 of 31 rows have no device record |
| Data | component_resale_prices: https source | FAIL | 1 rows |
| Data | repair_prices: device references | FAIL | 5 of 41 rows have no device record |
| Data | every provider has phone | FAIL | 8 missing |
| Data | providers have coordinates | FAIL | none |
| Data | device model numbers present | FAIL | 30 of 44 missing |
| Directory | alternatives sorted by distance | BLOCKED | no coordinates in provider data and no distance feature |
| Directory | authorised or ReLoop-verified provider display | BLOCKED | no record is verified |
| Calculator | six device scenarios verified through the UI | BLOCKED | not scripted in this run |

`tests/value.py` fails because it tests value.js, which index.html no longer loads (replaced by pricing.js). Low severity.
