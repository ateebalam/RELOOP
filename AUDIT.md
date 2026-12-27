# Phase 0 audit (2026-12-27)
Heads: main 37d20ef, delhi-provider-directory 99d8e84, reloop-phase-1-3 81ee052.
The ReParts branch's history is 20 commits behind Delhi, but its files are Delhi plus 20 ReParts changes.

## Inventory
- Providers (data/db): 19 recyclers, 10 collection centres, 6 repair centres, 2 refurbishers, 2 buyback.
- Brands 15. Device lists: data/devices.json 67 (used by the app), data/db/devices.json 68, data/reparts 7.
- ReParts: 28 components, 2 prices, 1 compatibility, 9 test methods, 1 document, 0 buyers.

## Problems
- Three device lists with no shared ID; 5 of 7 ReParts phones are not in the app list.
- 10 provider records have no phone and 8 no address. No provider is verified.
- Repeated company names (TES-AMM, Shiv Shakti, Greeniva) need branch-level identity.
- App models cover only phones, tablets, laptops, watches and audio.
- Legacy provider files and data/db overlap.
