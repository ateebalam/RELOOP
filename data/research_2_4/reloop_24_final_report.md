# ReLoop 2.4 — Final Research Report

**Consolidated deliverable: executive summary, methodology, data dictionary, unverified and missing information, integration guidance**

Research date: 27 December 2026 · Currency: INR · Geography: India, Delhi NCR prioritised
Prepared for direct technical integration into ReLoop 2.4

---

## 1. Executive summary

This bundle contains 18 datasets and 760 records covering device identity, resale pricing, repair components, compatibility, repair costs, DataSafe erasure guidance, provider research, video tutorials and research gaps for the Indian second-hand electronics market. Across the 747 records that carry a verification status, 294 are `VERIFIED_OFFICIAL`, 86 are `VERIFIED_MULTIPLE_SOURCES`, 278 are `PARTIALLY_VERIFIED`, 63 are `THIRD_PARTY_ONLY`, 5 are `PENDING_VERIFICATION`, 19 are `NOT_FOUND` and 2 are `OUTDATED`.

The dataset is usable for integration now. It is not complete, and the incompleteness is documented rather than hidden: 43 research gaps, 13 device records requested but not built, 24 records explicitly marked as unverified or negative findings, and three gaps marked as blocking for specific product features.

Four findings shape how ReLoop should use this data.

**Resale pricing cannot yet support a repair-versus-sell recommendation.** Every device price in the dataset is an asking price. No Indian platform publishes completed-transaction prices, so GAP028 records that a comparison between repair, resale, reuse and recycling cannot be made on transaction evidence yet.

**Component values come in four kinds that must never be mixed.** New part price, repair service price, used component resale price and scrap value are separated into distinct datasets and enumerated fields, because a repair decision computed from a blended average would be wrong in sign as well as magnitude.

**Compatibility is not the same as fit.** Ten of 19 compatibility records are `COMPATIBILITY_UNKNOWN`, and several confirmed-fitting parts carry calibration or software-pairing restrictions that disable features such as Face ID or a fingerprint sensor after replacement.

**Some headline claims dissolve under scrutiny.** The widely reported finding that Apple's self-service parts cost about ₹100 more than an Apple-fitted repair compares a GST-inclusive part price with a tax-exclusive service price. Normalised, the relationship reverses. That correction is recorded in the data and in the Phase 2 report rather than repeated as a finding.

---

## 2. What Phase 4 changed

Phase 4 was a completeness and integrity pass rather than new market research. Four changes matter.

**Twenty-three price records were linked to devices that already existed.** Component price rows for the Galaxy S22, S23, S23 Ultra, S24 Ultra, iPhone 13 and iPhone 15 Pro Max carried `NOT_LINKED` even though matching device records existed in `device_master`. Those rows now carry the correct `device_id`, which means they can be joined to resale and DataSafe data for the first time. Each affected row records the correction in its research notes.

**Thirteen missing device records were formally requested.** Price data exists for the Galaxy S22 Plus, S22 Ultra, S23 FE, S23 Plus, S24 FE, S24 Plus, S25, S25 Plus, S25 Ultra, iPhone 16, iPhone 16 Pro Max, iPhone 17 and iPhone 17 Pro, but none of these models has a `device_master` record. Rather than create thin records to make the join work, they are now logged in `missing_model_categories` with the reason, so the gap is visible in the product rather than silently producing orphaned prices.

**Gap priorities were normalised.** The `priority` column previously mixed two vocabularies, carrying both `P1`/`P2`/`P3` and `HIGH`/`MEDIUM`/`LOW` across different rows. Twelve records were converted to the single `P1`–`P3` scale, with each change noted in the record. The distribution is now 17 at P1, 23 at P2 and 3 at P3.

**The GAP041 audit trail was updated.** That record documented the Phase 2 deferral of the specification pass. It now notes that Phase 3 closed 24 of the 26 outstanding device records and that the two remaining undated feature phones are tracked in GAP042. The record is retained rather than deleted, so the deferral stays auditable.

---

## 3. Methodology

Research was conducted on 27 December 2026 against live sources, in English and Hindi-language-capable search, prioritising Indian market context and INR pricing.

Sources were selected in a deliberate order of preference: manufacturer documentation and official support pages first, then government and standards bodies, then reputable repair and refurbishment organisations, then established resale platforms, then credible independent technical sources. Unsupported blogs, scraped aggregators and unverified social media claims were excluded as evidence, with two exceptions recorded explicitly at low confidence where no better source existed and the record was still worth carrying.

Every record carries a source URL, a source identifier that resolves in `sources_registry.csv`, a date researched, a verification status, a confidence level and research notes. Provenance is machine-checkable: the validation pass confirms that no record cites a URL absent from the registry and no record cites a source identifier that does not exist.

Where evidence was absent, the record says so. `NOT_FOUND` is used for a negative finding where a search was performed and nothing adequate was located, which is information in itself. `PENDING_VERIFICATION` is used for a record that is stored but unevidenced. Neither is filled with a plausible guess. Twenty-six device records that previously carried `NOT_FOUND` release years were researched and 24 were resolved with sourced dates, which is what closing a gap looks like rather than inferring years from model names.

Conflicts were preserved rather than reconciled. Where two official sources disagree, as with Samsung's repair cost page and its Screen Fix+ programme, both figures are stored as separate records and the conflict is documented. Where a figure could not be compared because the basis differed, as with Apple's tax-inclusive part prices against tax-exclusive service prices, both tax bases are recorded in a dedicated field so the error is visible to any integrator who tries to subtract one from the other.

Verification labels carry fixed meanings throughout: `VERIFIED_OFFICIAL` means the manufacturer or a standards body states the fact on its own page; `VERIFIED_MULTIPLE_SOURCES` means two or more independent sources corroborate; `PARTIALLY_VERIFIED` means a single-source observation; `THIRD_PARTY_ONLY` means an aggregator, blog or forum claim; `OUTDATED` means the source is superseded or the product is end-of-life; `NOT_FOUND` means searched and absent.

---

## 4. Data dictionary

### 4.1 Datasets

| File | Rows | Purpose |
|---|---|---|
| `device_master.csv` | 39 | One record per device, 18 fields including brand, model number, release year, specifications and provenance |
| `device_variants.csv` | 6 | Regional or configuration variants linked to a parent device |
| `device_resale_prices.csv` | 68 | Asking prices by device and condition grade, 19 fields |
| `device_components.csv` | 29 | Component-level records including part grade, calibration requirement and independent replaceability |
| `component_compatibility.csv` | 19 | Cross-device and cross-generation compatibility with restriction type |
| `component_prices.csv` | 110 | New genuine and aftermarket part prices by price type and tax basis |
| `component_resale_prices.csv` | 31 | Used component, aftermarket part and scrap recovery values, separated by value type |
| `component_testing_methods.csv` | 8 | How to test a component after replacement |
| `repair_prices.csv` | 41 | Repair service prices by provider tier, 19 fields |
| `repair_tutorials.csv` | 12 | Repair procedures with difficulty, tools and warnings |
| `datasafe_device_guides.csv` | 46 | Platform and device-specific erasure guides, 21 fields |
| `datasafe_condition_matrix.csv` | 14 | Scenario-level guidance for devices in non-standard condition |
| `datasafe_providers.csv` | 8 | Data destruction providers with certification evidence level |
| `datasafe_video_tutorials.csv` | 7 | Verified video links with official status and language |
| `provider_research.csv` | 6 | Provider and market research records |
| `sources_registry.csv` | 260 | Every source with type, reliability and access date |
| `research_gaps.csv` | 43 | Documented unknowns with priority, blocking status and next step |
| `missing_model_categories.csv` | 13 | Devices with data but no master record, with reason and status |

### 4.2 Enumerated fields integrators must respect

- `verification_status`: `VERIFIED_OFFICIAL`, `VERIFIED_MULTIPLE_SOURCES`, `PARTIALLY_VERIFIED`, `THIRD_PARTY_ONLY`, `PENDING_VERIFICATION`, `NOT_FOUND`, `OUTDATED`.
- `compatibility_status`: `CONFIRMED_COMPATIBLE`, `LIKELY_COMPATIBLE_UNVERIFIED`, `INCOMPATIBLE`, `COMPATIBILITY_UNKNOWN`. There is no "probably fine" default; unknown is a distinct state and must not be treated as compatible.
- `value_type` in `component_resale_prices`: `NEW_AFTERMARKET_PART_PRICE`, `USED_OR_REFURBISHED_COMPONENT_PRICE`, `SCRAP_OR_MATERIAL_RECOVERY_VALUE`. New genuine part prices live in `component_prices` instead, deliberately not duplicated.
- `provider_tier` in `repair_prices`: `OFFICIAL_SERVICE_CENTRE`, `AUTHORISED_SERVICE_PROVIDER`, `THIRD_PARTY_SHOP`. An official price and a third-party price are not the same kind of number.
- `price_basis` in `repair_prices`: `PUBLISHED_LIST_PRICE`, `PUBLISHED_PROGRAMME_PRICE`, `PUBLISHED_RATE_CARD`, `PUBLISHED_RANGE_ACROSS_MODELS`, `ADVERTISED_STARTING_PRICE`. An advertised starting price is not a quote for a specific grade.
- `tax_note` in `component_prices`: values include `GST included`, `GST extra`, `Excludes tax` and `NOT_STATED`. Where tax treatment is not stated, it must not be inferred.
- `requires_calibration` in `device_components`: `YES`, `NO` or `NOT_RESEARCHED`. An unresearched requirement is not an absence of one, and the field is never defaulted to `NO`.
- `priority` in `research_gaps`: `P1`, `P2`, `P3` only, after normalisation in Phase 4.
- `device_id` sentinel values: `NOT_DEVICE_SPECIFIC` marks a value that legitimately applies to a class rather than a model, such as a scrap rate per kilogram. `NOT_LINKED` marks a record whose device could not be resolved, which after Phase 4 means a device genuinely absent from the master.

### 4.3 Field-level notes

`release_year` may be `NOT_FOUND`, and that is meaningful: two devices sit there because the hardware variant cannot be determined, not because research was skipped. `part_number` is `NOT_FOUND` throughout the Motorola and several Apple and Samsung component records because the manufacturers' price lists do not publish part numbers; no part number was inferred from a similar model.

`workstream` in `research_gaps` is free text and retains legacy phase-prefixed labels such as `P1 Providers` alongside plain labels such as `ReParts`. This is documented rather than silently rewritten, because the labels carry research-phase history that would be lost in a rename.

---

## 5. Erasure evidence and handover states

The brief requires distinguishing what a seller reports from what has actually been verified. The dataset represents five distinct states, and they are not interchangeable.

| State | Meaning | Where it lives |
|---|---|---|
| User-reported reset | The seller says the device was reset. This is a claim, not evidence. | `datasafe_condition_matrix` SCN-M, which records that a claim is not evidence and that erasure cannot be confirmed on that basis |
| Provider-confirmed reset | A service provider states it performed a reset | `datasafe_providers` records `certification_evidence_level` and `certificate_issuance`, distinguishing a claimed certification from an evidenced one |
| Verified sanitisation | Erasure was performed to a defined standard and confirmed | `datasafe_device_guides` `verification_method` plus `applicable_standards` on the relevant condition-matrix rows |
| Physical destruction | The device was destroyed rather than reused | `datasafe_condition_matrix` `physical_destruction_appropriate_when`, with certificate of destruction as the verification route |
| Not verified | Nothing establishes the data state | Any record carrying `NOT_FOUND` or `PENDING_VERIFICATION`, and condition-matrix rows whose `erasure_verifiable` value begins `NO` |

One honest limitation belongs here. There is no single handover-record file with a per-transaction evidence field; the five states are represented across these existing fields and must be composed by the application. A dedicated handover table with one column per state would make this cleaner, and that is a schema recommendation rather than something this dataset already provides.

The data also holds a standing caution on this topic. A factory reset is not forensic-grade sanitisation, and no record claims that inaccessible data has been erased. Where a device cannot boot or cannot be unlocked, the condition matrix records that erasure cannot be confirmed rather than implying that it happened.

---

## 6. Unverified and negative records

Twenty-six records are explicitly marked as unverified, absent or superseded. They are listed here so they are not mistaken for findings.

**Pending verification (5):** `CMPAT019` in component compatibility, `DEV029` (JioPhone, model identity ambiguous), and gaps `GAP032` (Samsung part pricing behind an interactive selector), `GAP038` (Samsung India calibration matrix) and `GAP041` (the specification-pass deferral, now largely resolved).

**Not found (19):** compatibility records `CMPAT003`, `CMPAT004` and `CMPAT005`; DataSafe guides `DSG037` (iQOO) and `DSG038` (Lava), both negative findings that no vendor-authored reset documentation exists; and gaps `GAP008`, `GAP013`, `GAP014`, `GAP015`, `GAP022`, `GAP023`, `GAP026`, `GAP028`, `GAP030`, `GAP031`, `GAP037`, `GAP040` and `GAP043`.

**Outdated (2):** `DSG039` (Micromax, superseded guidance) and source `S110`.

Two entries in the registry are duplicate registrations of a single URL, `S013`/`S113` for an Apple support page and `S069`/`S174` for a Geekman article. Both identifiers are retained because existing records cite each of them, and both rows are annotated so integrators treat each pair as one source.

---

## 7. Missing information

**Thirteen device records are requested and unbuilt.** Price data exists for the Galaxy S22 Plus, S22 Ultra, S23 FE, S23 Plus, S24 FE, S24 Plus, S25, S25 Plus, S25 Ultra, iPhone 16, iPhone 16 Pro Max, iPhone 17 and iPhone 17 Pro, but none has a device record. Until those records exist, those prices cannot be joined to resale or DataSafe data. They are logged in `missing_model_categories` with status `OPEN - DEVICE RECORD REQUIRED`.

**Two device records cannot be dated.** The Nokia 105 4G exists as both a 2021 and a 2023 variant with different dimensions, and Jio's own page now blends JioPhone and JioBharat branding, so neither can be assigned a single release year without knowing the variant (GAP042).

**Three gaps are blocking for specific features.** GAP028 blocks any repair-versus-resale recommendation because no completed-transaction prices exist. GAP034 blocks used-component valuation because all observed figures are asking prices. GAP035 and GAP036 together block scrap-value calculations: there is no official used-part grading standard, and published scrap rates diverge by more than an order of magnitude, from roughly ₹54 per kilogram for mixed phones to a ₹1,450 per kilogram circuit-board benchmark.

**Two research areas remain thin.** Indian provider intelligence is limited to six research records and eight DataSafe providers, and no Indian buyer or refurbisher pricing intelligence was obtained (GAP015). Battery condition is almost never disclosed in Indian resale listings (GAP030), which caps how precise any condition-based valuation can be.

---

## 8. Integration recommendations

1. Join on `device_id` and treat `NOT_DEVICE_SPECIFIC` and `NOT_LINKED` as distinct sentinels with different meanings: a class-level value versus an unresolved device.
2. Never compare two prices without checking `tax_note` and `price_basis` first. The Apple part-versus-repair case shows how a plausible headline becomes a false claim when tax bases are mixed.
3. Display `provider_tier` wherever a repair price is shown. Blending official and third-party prices produces a figure that describes no real market.
4. Treat `COMPATIBILITY_UNKNOWN` as unknown in the interface and never as compatible by default. Surface calibration and pairing restrictions at the point of part selection, because a part that fits and then disables Face ID is not compatible.
5. Keep scrap value out of any repair-or-recycle calculation until GAP035 and GAP036 are resolved. The current spread cannot support a recommendation.
6. Show component grade alongside any component price. An aftermarket part price and a genuine part price for the same model are not interchangeable inputs to a repair decision.
7. Treat `release_year = NOT_FOUND` as genuinely unknown rather than deriving it from a similar model name, which Phase 3 showed would have mis-dated at least two devices.
8. Route Kobo, JioPhone and itel users to manufacturer support rather than showing a reset procedure, because no verified procedure exists for those devices in this dataset.
9. Surface the Kindle pre-2013 reset warning before any reset prompt. It is the clearest case in the data where the correct-looking action permanently disables the device.
10. Present erasure state using the five-state model in section 5 rather than a binary reset/not-reset flag, and never present a user-reported reset as verified sanitisation.

---

## 9. Limits of this research

This dataset does not establish market prices, only observed asking prices, and it does not establish that any component is functional, because that requires physical testing. Compatibility is recorded as evidence and restriction, not as an assurance that a substituted part will work.

Coverage is deliberately uneven. Smartphone repair economics are researched in depth for Apple, Samsung, Motorola and Google; tablets, e-readers and feature phones are covered more thinly; and several categories named in the brief have documented gaps rather than thin records, which is the intended trade-off. The brief's instruction not to sacrifice source quality for record count was applied literally, which is why some categories carry few records and large documented gaps rather than many weakly-evidenced ones.

Every figure is dated 27 December 2026 or earlier as recorded per record. Prices in this market move, and an undated price is not usable.

---

## 10. Sources

All 260 sources are registered in `sources_registry.csv` with identifiers and access dates. The principal sources behind the findings discussed above:

- Apple Self Service Repair India and official service pricing: [Gadgets Now](https://gadgetsnow.indiatimes.com/tech-news/apple-opens-self-service-repair-in-india-what-the-parts-cost/articleshow/136814012.cms), [Techlomedia](https://techlomedia.in/2026/12/apple-opens-genuine-iphone-parts-sales-to-independent-repair-shops-in-india-128920/), [Apple Repair Assistant](https://support.apple.com/en-gb/120579), [Apple genuine batteries](https://support.apple.com/en-gb/103269)
- Samsung India repair and programme pricing: [repair cost](https://www.samsung.com/in/support/repair-cost/), [Screen Fix+](https://www.samsung.com/in/care-pack/smartphones-care-pack/), [spare part pricing](https://www.samsung.com/in/support/spare-part-pricing-list-for-repair/)
- Motorola India parts and labour: [out-of-warranty parts price list](https://en-in.support.motorola.com/app/answers/detail/a_id/133816/~/india-out-of-warranty-parts-price-list)
- Parts pairing and calibration: [iFixit on parts pairing](https://www.ifixit.com/News/69320/how-parts-pairing-kills-independent-repair), [Google Pixel calibration](https://support.google.com/pixelphone/answer/13537318), [Samsung US S25 calibration](https://www.samsung.com/us/support/answer/ANS10010034/)
- Repair providers: [Aptronix](https://portal.aptronixindia.com/service/replacement-charges), [Instafixx](https://instafixx.com/iphone-screen-replacement/), [iTweak](https://www.itweak.in/iphone-repair-services/screen), [HelloRE](https://hellore.in/blogs/iphone-screen-replacement-cost-original-vs-copy)
- Scrap and material recovery: [National Recycling](https://www.nationalrecycling.in/blog/e-waste-scrap-rate-india-pcb-server-laptop/), [Recycle Expert](https://recycleexpert.in/pricing), [ScrapX Trade](http://scrapxtrade.com/today-motherboards-circuit-boards-price)
- DataSafe procedures and standards: [Amazon Kindle factory reset](https://www.amazon.com/gp/help/customer/display.html?nodeId=G4EWAYLEKM2UGFAC), [Nokia 3310 restore factory settings](https://www.hmd.com/en_gb/support/nokia-3310-user-guide/restore-factory-settings?locale=en-GB), [Kobo reset article](https://help.kobo.com/hc/en-us/articles/360017605114-Reset-your-Kobo-eReader)
- Device specifications used in the verification pass: [OnePlus 12](https://www.oneplus.in/12/specs), [Redmi Note 13 5G](https://www.mi.com/global/product/redmi-note-13-5g/specs/), [iPad 9th generation](https://support.apple.com/en-gb/111898), [MacBook Air M1](https://support.apple.com/en-us/111883), [Motorola moto g34 5G](https://en-us.support.motorola.com/app/answers/detail/a_id/178078/p/11148)
