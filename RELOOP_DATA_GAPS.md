# Data gaps
| Dataset | Current records | Missing information | Required research |
|---|---|---|---|
| Device models | 44 (data/v24), 97 (devices.json), 68 (db) | 30 of 44 lack model numbers; variants 6 | Yes |
| Components | 29 | Part numbers, compatibility (19 records) | Yes |
| Repair prices | 41 | 5 rows have no device record | Yes |
| Part prices | 110 | 55 rows have no device record | Yes |
| Providers | 37 listings | 8 without phone, no coordinates, none verified; no repair shops beyond brand centres | Yes |
| Recovery values | 68 device, 31 part | 23 part rows have no device record; 1 non-https source; no scrap values | Yes |

Canonical ID: use `data/v24/devices.json` ids; map the other two lists to it by reviewed aliases, never by similar names.
