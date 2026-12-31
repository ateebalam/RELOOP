# End-to-end report
Headless Chromium, local server.

e2e: 147 tests, 137 pass, 7 fail, 3 blocked.

| Suite | Result | Checks passed |
|---|---|---|
| tests/run.py | PASS | 24 |
| tests/persistence.py | PASS | 12 |
| tests/reparts.py | PASS | 17 |
| tests/v24.py | PASS | 431 |
| tests/data_check.py | PASS | 1 |
| tests/value.py | FAIL | 0 |

Not covered: external links and map tiles, real devices, Vercel, print dialog.

| Area | Test | Result | Note |
|---|---|---|---|
| Route | home at 1440 | PASS |  |
| Route | device at 1440 | PASS |  |
| Route | learn at 1440 | PASS |  |
| Route | about at 1440 | PASS |  |
| Route | directory at 1440 | PASS |  |
| Route | reparts at 1440 | PASS |  |
| Route | datasafe at 1440 | PASS |  |
| Route | missing at 1440 | PASS |  |
| Route | brand at 1440 | PASS |  |
| Route | model at 1440 | PASS |  |
| Route | condition at 1440 | PASS |  |
| Route | details at 1440 | PASS |  |
| Route | results at 1440 | PASS |  |
| Route | checklist at 1440 | PASS |  |
| Route | home at 1280 | PASS |  |
| Route | device at 1280 | PASS |  |
| Route | learn at 1280 | PASS |  |
| Route | about at 1280 | PASS |  |
| Route | directory at 1280 | PASS |  |
| Route | reparts at 1280 | PASS |  |
| Route | datasafe at 1280 | PASS |  |
| Route | missing at 1280 | PASS |  |
| Route | brand at 1280 | PASS |  |
| Route | model at 1280 | PASS |  |
| Route | condition at 1280 | PASS |  |
| Route | details at 1280 | PASS |  |
| Route | results at 1280 | PASS |  |
| Route | checklist at 1280 | PASS |  |
| Route | home at 768 | PASS |  |
| Route | device at 768 | PASS |  |
| Route | learn at 768 | PASS |  |
| Route | about at 768 | PASS |  |
| Route | directory at 768 | PASS |  |
| Route | reparts at 768 | PASS |  |
| Route | datasafe at 768 | PASS |  |
| Route | missing at 768 | PASS |  |
| Route | brand at 768 | PASS |  |
| Route | model at 768 | PASS |  |
| Route | condition at 768 | PASS |  |
| Route | details at 768 | PASS |  |
| Route | results at 768 | PASS |  |
| Route | checklist at 768 | PASS |  |
| Route | home at 390 | PASS |  |
| Route | device at 390 | PASS |  |
| Route | learn at 390 | PASS |  |
| Route | about at 390 | PASS |  |
| Route | directory at 390 | PASS |  |
| Route | reparts at 390 | PASS |  |
| Route | datasafe at 390 | PASS |  |
| Route | missing at 390 | PASS |  |
| Route | brand at 390 | PASS |  |
| Route | model at 390 | PASS |  |
| Route | condition at 390 | PASS |  |
| Route | details at 390 | PASS |  |
| Route | results at 390 | PASS |  |
| Route | checklist at 390 | PASS |  |
| Route | home at 360 | PASS |  |
| Route | device at 360 | PASS |  |
| Route | learn at 360 | PASS |  |
| Route | about at 360 | PASS |  |
| Route | directory at 360 | PASS |  |
| Route | reparts at 360 | PASS |  |
| Route | datasafe at 360 | PASS |  |
| Route | missing at 360 | PASS |  |
| Route | brand at 360 | PASS |  |
| Route | model at 360 | PASS |  |
| Route | condition at 360 | PASS |  |
| Route | details at 360 | PASS |  |
| Route | results at 360 | PASS |  |
| Route | checklist at 360 | PASS |  |
| Buttons | home: 20 buttons click without errors | PASS |  |
| Buttons | learn: 11 buttons click without errors | PASS |  |
| Buttons | about: 9 buttons click without errors | PASS |  |
| Buttons | directory: 15 buttons click without errors | PASS |  |
| Buttons | reparts: 12 buttons click without errors | PASS |  |
| Buttons | datasafe: 16 buttons click without errors | PASS |  |
| Buttons | missing: 9 buttons click without errors | PASS |  |
| Assessment | phone selectable | PASS |  |
| Assessment | phone requires brand | PASS |  |
| Assessment | phone requires details | PASS |  |
| Assessment | phone result | PASS |  |
| Assessment | laptop selectable | PASS |  |
| Assessment | laptop requires brand | PASS |  |
| Assessment | laptop requires details | PASS |  |
| Assessment | laptop result | PASS |  |
| Assessment | tablet selectable | PASS |  |
| Assessment | tablet requires brand | PASS |  |
| Assessment | tablet requires details | PASS |  |
| Assessment | tablet result | PASS |  |
| Assessment | audio selectable | PASS |  |
| Assessment | audio requires brand | PASS |  |
| Assessment | audio requires details | PASS |  |
| Assessment | audio result | PASS |  |
| Assessment | watch selectable | PASS |  |
| Assessment | watch requires brand | PASS |  |
| Assessment | watch requires details | PASS |  |
| Assessment | watch result | PASS |  |
| Assessment | charger selectable | PASS |  |
| Assessment | charger requires brand | PASS |  |
| Assessment | charger requires details | PASS |  |
| Assessment | charger result | PASS |  |
| Assessment | back returns to details | PASS |  |
| Assessment | refresh goes home with saved result | PASS |  |
| DataSafe | rejects working + dead | PASS |  |
| DataSafe | rejects dead + screen | PASS |  |
| DataSafe | rejects dead + touch | PASS |  |
| DataSafe | rejects working + nodisplay | PASS |  |
| DataSafe | rejects unknown + working | PASS |  |
| DataSafe | rejects removed + soldered | PASS |  |
| DataSafe | independent faults accepted | PASS |  |
| DataSafe | swollen battery safety | PASS |  |
| DataSafe | working phone result | PASS |  |
| ReParts | known model found | PASS |  |
| ReParts | unsupported model explained | PASS |  |
| Directory | PIN with providers | PASS |  |
| Directory | empty PIN shows nearby alternatives automatically | PASS |  |
| Directory | says when the exact PIN has no listing | PASS |  |
| Directory | invalid PIN is rejected with a message | PASS |  |
| Directory | alternatives sorted by distance | BLOCKED | no coordinates in provider data and no distance feature |
| Directory | unverified listings labelled | PASS |  |
| Directory | no false verified badge | PASS |  |
| Directory | authorised or ReLoop-verified provider display | BLOCKED | no record is verified |
| Calculator | missing value is not invented | PASS |  |
| Calculator | gain range | PASS |  |
| Calculator | loss wording | PASS |  |
| Calculator | mixed range | PASS |  |
| Calculator | six device scenarios verified through the UI | BLOCKED | not scripted in this run |
| Data | unique device IDs | PASS |  |
| Data | component_prices: device references | FAIL | 55 of 110 rows have no device record |
| Data | component_prices: https source | PASS |  |
| Data | component_prices: min not above max | PASS |  |
| Data | component_resale_prices: device references | FAIL | 23 of 31 rows have no device record |
| Data | component_resale_prices: https source | FAIL | 1 rows |
| Data | component_resale_prices: min not above max | PASS |  |
| Data | device_resale_prices: device references | PASS |  |
| Data | device_resale_prices: https source | PASS |  |
| Data | device_resale_prices: min not above max | PASS |  |
| Data | repair_prices: device references | FAIL | 5 of 41 rows have no device record |
| Data | repair_prices: https source | PASS |  |
| Data | repair_prices: min not above max | PASS |  |
| Data | device_components: device references | PASS |  |
| Data | device_components: https source | PASS |  |
| Data | device_components: min not above max | PASS |  |
| Data | unique provider IDs | PASS |  |
| Data | every provider has phone | FAIL | 8 missing |
| Data | providers have coordinates | FAIL | none |
| Data | device model numbers present | FAIL | 30 of 44 missing |
