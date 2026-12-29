# ReLoop 2.4 — Phase 2 Research Report

**ReParts: components, compatibility, component values and repair prices**

Research date: 27 December 2026 · Currency: INR · Geography: India, Delhi NCR prioritised
Prepared for direct technical integration into ReLoop 2.4

---

## 1. What Phase 2 delivered

Phase 2 built the ReParts half of the ReLoop 2.4 data model: what a device is made of, which parts can be moved between devices, what a part is worth in four different senses, and what a repair actually costs depending on who does it.

| Dataset | Rows | Change in Phase 2 |
|---|---|---|
| `device_components.csv` | 29 | Rebuilt to an 18-field 2.4 schema, 6 Motorola devices added |
| `component_compatibility.csv` | 19 | Rebuilt to a four-value vocabulary, calibration and pairing modelled as axes |
| `component_prices.csv` | 110 | +18 rows: 14 Motorola official part prices, 4 Samsung Screen Fix+ prices |
| `component_resale_prices.csv` | 31 | New file |
| `repair_prices.csv` | 41 | New file |
| `sources_registry.csv` | 207 | +37 sources (S170–S211, plus S212) |
| `device_master.csv` | 39 | +6 Motorola devices (DEV034–DEV039) |
| `research_gaps.csv` | 41 | +10 gaps (GAP032–GAP041) |

Every row carries a source URL, source type, date researched, verification status, confidence and research notes. Every source URL in the new and rebuilt datasets was checked against `sources_registry.csv` before delivery; the check now returns zero unregistered URLs.

---

## 2. The four values that must never be mixed

The 2.4 brief is explicit that a new replacement-part price, a repair-service price, a used working component's resale price, and scrap or material recovery value are four different numbers. Phase 2 enforces that separation structurally rather than by convention.

- **New replacement-part price** lives in `component_prices.csv`, with `price_type` distinguishing `GENUINE_PART_RETAIL_PRICE_INR_INCL_GST` (Apple self-service), `GENUINE_PART_RETAIL_PRICE_INR_EXCL_GST` (Motorola) and `OFFICIAL_SCREEN_REPAIR_PROGRAM_PRICE_INR` (Samsung Screen Fix+).
- **Repair-service price** lives in `repair_prices.csv` alone, with a `provider_tier` of `OFFICIAL_SERVICE_CENTRE`, `AUTHORISED_SERVICE_PROVIDER` or `THIRD_PARTY_SHOP`.
- **Used component resale price** and **scrap value** share `component_resale_prices.csv` but are separated by `value_type`, which takes only `USED_OR_REFURBISHED_COMPONENT_PRICE`, `NEW_AFTERMARKET_PART_PRICE` or `SCRAP_OR_MATERIAL_RECOVERY_VALUE`.

New genuine part prices were deliberately left in `component_prices.csv` rather than duplicated into `component_resale_prices.csv`. The alternative would have created two rows for one observation, which is exactly the kind of duplication the brief warns against.

The three Apple official repair-service rows that appear in `repair_prices.csv` (iPhone 15 display ₹27,900, iPhone 15 battery ₹10,900, iPhone 13 battery ₹9,900) are the same observations recorded in `component_prices.csv` as PRC081, PRC082 and PRC085. Their research notes say so explicitly. This is a deliberate cross-reference, not a second measurement, and integrators should treat the two as one fact.

---

## 3. The Apple finding, and the correction it needed

Apple opened Self Service Repair in India in December 2026 through Servify, selling genuine parts directly to individuals. Five independent publications reported the same price table, which is why those prices carry `VERIFIED_MULTIPLE_SOURCES` ([Gadgets Now](https://gadgetsnow.indiatimes.com/tech-news/apple-opens-self-service-repair-in-india-what-the-parts-cost/articleshow/136814012.cms), [Techlomedia](https://techlomedia.in/2026/12/apple-opens-genuine-iphone-parts-sales-to-independent-repair-shops-in-india-128920/), [Smartprix](https://www.smartprix.com/bytes/apple-self-service-repair-in-india-is-here-and-it-makes-little-sense/), [Financial Express](https://www.financialexpress.com/life/technology-home-repair-or-service-center-which-is-the-cheaper-way-to-repair-your-iphone-4413945/), [Geekman](https://www.geekman.in/apple-self-service-repair-india-price/)).

The widely reported headline is that buying the part yourself costs about ₹100 more than letting Apple fit it: an iPhone 16 display part at ₹28,000 against a fitted screen service at ₹27,900, and an iPhone 17 battery part at ₹11,000 against ₹10,900 fitted.

**That headline does not survive a tax-basis check, and the dataset shows why.** The Apple self-service part prices are recorded with GST included. Apple's out-of-warranty service prices are recorded as excluding tax. Comparing ₹28,000 inclusive against ₹27,900 exclusive is a nominal comparison across two different tax bases. Normalise for GST at 18 percent and the fitted repair is materially more expensive than the part, not ₹100 cheaper.

This is recorded in the data rather than resolved in prose: PRC072 carries `tax_note = "GST included"` and PRC081 carries `tax_note = "Excludes tax"`. Both rows are correct as observed. The comparison between them is what was wrong, and the Phase 2 report states the correction so that nobody builds a "self-repair saves nothing" claim into the product on the strength of a mismatched basis. ReLoop should either display both figures with their tax basis visible or normalise before comparing, and never subtract one from the other silently.

A second Apple finding is more robust. Genuine used Apple parts can be paired to an iPhone 15 or later running iOS 18, but Repair Assistant refuses to pair a part taken from a device reported lost or stolen ([iFixit](https://www.ifixit.com/News/69320/how-parts-pairing-kills-independent-repair), [iFixit Answers](https://www.ifixit.com/Answers/View/984891/Unverified+battery+in+iPhone+13)). Reusing an iPhone 13 display without transferring its paired chip disables Face ID. These are recorded as compatibility restrictions, not as warnings in prose.

---

## 4. Samsung: two official pages, two prices, no reconciliation

Samsung India prices the same screen work differently on two of its own pages, and both figures are official.

| Model | Repair cost page | Screen Fix+ page |
|---|---|---|
| Galaxy S24 | ₹9,730 | ₹11,500 |
| Galaxy S23 | ₹20,330 | ₹11,800 |
| Galaxy S23 Ultra | ₹16,450 | ₹19,400 |
| Galaxy S24 Ultra | ₹17,780 | ₹20,300 |

Source: [Samsung India repair cost](https://www.samsung.com/in/support/repair-cost/) and [Samsung Screen Fix+](https://www.samsung.com/in/care-pack/smartphones-care-pack/).

These are stored as separate rows and deliberately not averaged. Notice that the direction of the discrepancy is not even consistent: Screen Fix+ is dearer for the S24 and S23 Ultra, cheaper for the S23, and the S23 gap runs the opposite way by a wide margin. Averaging would produce a number that appears in neither official source and is true of nothing. The pages do not explain whether the difference is labour, warranty, part grade or programme margin, so the data records the conflict and the gap list records the unanswered question.

Samsung's official part pricing could not be captured at all. The [spare part pricing page](https://www.samsung.com/in/support/spare-part-pricing-list-for-repair/) returns no extractable price table because prices sit behind an interactive model selector. This is recorded as GAP032 rather than filled with a third-party figure.

One structural point matters for anyone comparing Samsung prices: Samsung distinguishes a screen repair, which replaces only the broken parts, from a screen module replacement that also replaces the bezel and battery. A Galaxy S24 module at ₹15,270 is therefore not comparable to a screen-only price from any other source, and the two row types are labelled differently for that reason.

---

## 5. Motorola: prices plus a labour card, but no derivable total

Motorola is the most transparent of the four manufacturers on parts. Its [official India out-of-warranty parts price list](https://en-in.support.motorola.com/app/answers/detail/a_id/133816/~/india-out-of-warranty-parts-price-list), effective 1 November 2026, publishes part prices excluding taxes and labour, and states that adhesive is charged extra. Fourteen part prices were captured from it.

It also publishes a flat labour rate card rather than per-repair totals: inspection ₹200, software ₹250, minor component ₹350, major component ₹500. These are recorded as `LABOUR_ONLY` rows in `repair_prices.csv`, not combined with part prices into a total. Motorola classifies touch panel assemblies, main boards and batteries as major components, so a screen repair carries the ₹500 labour rate plus an adhesive charge on top of the part price. The adhesive charge is not quantified in the published list.

The consequence is stated plainly in GAP039: a Motorola repair total cannot be derived from official data alone without an assumption about which labour tier and adhesive charge apply. Rather than make that assumption, the data keeps parts and labour apart and lets ReLoop apply its own rules visibly.

Official Motorola part numbers were not published in the price list, so `part_number` is `NOT_FOUND` throughout those rows. No part number was inferred from a similar-looking model.

---

## 6. Compatibility is not the same as fit

The 2.4 brief requires compatibility to be one of four values and forbids assuming that similar-looking parts are compatible. Phase 2 rebuilt `component_compatibility.csv` around that vocabulary: `CONFIRMED_COMPATIBLE`, `LIKELY_COMPATIBLE_UNVERIFIED`, `INCOMPATIBLE`, `COMPATIBILITY_UNKNOWN`.

Across 19 rows the distribution is 8 confirmed, 1 incompatible and 10 unknown. That skew towards unknown is the honest result, not an incomplete job. Where no evidence existed, the record says `COMPATIBILITY_UNKNOWN` and the gap list explains why.

The substantive finding is that a part can fit perfectly and still not work. Phase 2 therefore models restriction type separately from physical fit, with values including `SOFTWARE_PAIRING`, `CALIBRATION`, `PARTS_PAIRING_HARDWARE`, `MODEL_SPECIFIC_PARTS`, `COMPOSITE_ASSEMBLY` and `PART_NUMBER_UNCERTAINTY`. Five rows carry a calibration restriction and four carry software pairing.

Concrete cases now in the data: a Pixel fingerprint sensor stops working after a display replacement until Google's under-display fingerprint calibration runs ([Google support](https://support.google.com/pixelphone/answer/13537318)), and a Pixel 9a owner reported that calibration was unavailable ([Google support thread](https://support.google.com/pixelphone/thread/481562181/)). That second record is one user's report, stored as `THIRD_PARTY_ONLY` with low confidence and the research notes state that it rests on a single user report rather than a documented policy.

Samsung's calibration matrix is published for the United States Galaxy S25 ([Samsung US](https://www.samsung.com/us/support/answer/ANS10010034/)). No Indian equivalent exists, and Samsung India's self-repair programme covers refrigerators, washing machines and air conditioners rather than phones ([Samsung India self-repair](https://www.samsung.com/in/support/self-repair/)). That makes the US matrix the best available evidence while leaving its applicability to Indian service practice unverified, which is what GAP038 records.

For Xiaomi, Redmi, POCO, Realme, Vivo, Oppo and OnePlus, no component-level serialisation or pairing documentation was found at all. This is recorded as `NOT_FOUND` in GAP037 specifically so that the absence is not misread as an absence of restrictions. These brands are among the highest-volume devices in the Indian second-hand market, so the unknown is commercially significant.

---

## 7. Component resale and scrap values

`component_resale_prices.csv` holds 31 rows: 10 used or refurbished component prices, 7 new aftermarket part prices and 14 scrap or material recovery values.

No Indian marketplace publishes completed-sale prices for used components. Every observed used-part figure is an asking price, and the dataset says so through `price_basis` values of `RETAIL_ASKING_PRICE`, `WHOLESALE_ASKING_PRICE` or `BRAND_LEVEL_QUARTILE_BAND`. GAP034 records that used component values will overstate what a seller actually receives, and marks it as blocking, because a resale-versus-repair recommendation built on asking prices can be wrong in sign.

Two further limits are recorded rather than papered over. There is no official grading standard for mobile displays; sellers use terms like original, pulled, OG, OEM, service pack and copy with no agreed definitions ([TheSaral](https://thesaral.com/mobile-repair-shop/original-vs-copy-mobile-screen), [ResellBazaar](https://resellbazaar.in/how-to-identify-a-duplicate-display-in-used-mobiles/)). And used-part listings never disclose battery health or cycle count for the part being sold, so used-part values are grade-only and cannot be condition-adjusted (GAP040).

The scrap numbers are the least usable data in the phase, and that is itself the finding. For nominally similar material the published Indian rates diverge by more than an order of magnitude:

- Mixed mobile phones: ₹54–66 per kg from one recycler ([Recycle Expert](https://recycleexpert.in/pricing)), ₹60–120 per kg from another ([Steel Baba](https://steel-baba.com/e-waste-scrap-rate-today/)).
- Mixed PCBs and motherboards: ₹110–135 per kg, against ₹120–190 per kg for low-grade consumer boards and ₹450–650 per kg for high-grade server and telecom boards ([National Recycling](https://www.nationalrecycling.in/blog/e-waste-scrap-rate-india-pcb-server-laptop/), [Vardhan Metals](https://www.vardhanmetals.com/)).
- A circuit board spot benchmark of ₹1,450 per kg ([ScrapX Trade](http://scrapxtrade.com/today-motherboards-circuit-boards-price)), roughly ten times the recycler buying rate for comparable material.
- Whole dead devices: ₹800–3,500 per unit from one recycler ([Cavro](https://cavro.in/service/recycle-electronics)) against ₹50–350 per unit for a dead Android phone on a price index ([Today Price Rates](https://resale.todaypricerates.com/old-mobile-phone-scrap-price)).

The benchmark figure is an index, not a buying price, which explains part of the spread but not all of it. Any material recovery value shown to a user could be wrong by a factor of several, so GAP036 marks this blocking and recommends narrowing to a small number of authorised Delhi NCR recyclers with written per-material rates before scrap value enters any calculation.

---

## 8. Repair prices across provider tiers

`repair_prices.csv` holds 41 rows across three tiers: 20 official service centre, 8 authorised service provider and 13 third-party shop.

The tiers genuinely differ, and the differences are not uniform. Aptronix, an Apple authorised service provider, quotes ₹28,123 tax-inclusive for an iPhone 15 display against Apple's own ₹27,900 before tax, and adds a stated ₹1,000 service charge on any repair involving part replacement ([Aptronix](https://portal.aptronixindia.com/service/replacement-charges)). That service charge is recorded as additional and excluded from the price, so the true walk-out cost is ₹1,000 higher than the figure in the row.

Instafixx publishes three grade tiers per model, which is unusually informative ([Instafixx](https://instafixx.com/iphone-screen-replacement/)): an iPhone 15 screen runs ₹10,000 compatible aftermarket, ₹16,000 refurbished original, or ₹26,500 Apple genuine, all fitted. The top tier sits close to Apple's own fitted price, which undercuts the common assumption that third-party repair is always cheaper. Each tier is its own row, because collapsing them would hide the single largest driver of price.

Some third-party data is weak and is labelled as such. Gadxy's iPhone 15 screen at ₹16,000 carries `THIRD_PARTY_ONLY` and low confidence because the same page quotes an iPhone 15 Pro below an iPhone 15, an internal inconsistency. HelloRE's ₹6,999 for an iPhone 13 is recorded as `ADVERTISED_STARTING_PRICE` rather than a typical price, since a starting price is not a quote for a specific grade. iTweak's ₹3,000–₹39,500 span covers front-glass-only work on old models through to an OEM display on an iPhone 17 Pro Max ([iTweak](https://www.itweak.in/iphone-repair-services/screen)); it is one row with `NOT_DEVICE_SPECIFIC`, and its midpoint is stored only to satisfy the schema. The research notes say ReLoop should not display that figure.

---

## 9. Schema changes integrators need to know

Four datasets changed shape in Phase 2. Anything written against the 2.3 schemas will need updating.

`device_components` moved to 18 fields, adding `part_grade`, `replaceable_independently`, `requires_calibration`, `calibration_requirement` and `repairability_note`. Note that `requires_calibration` is `YES` for one row and `NOT_RESEARCHED` for the other 28. An unknown calibration requirement is not the same as a known absence of one, and the field is deliberately not defaulted to `NO`.

`component_compatibility` moved to 18 fields with the four-value `compatibility_status`. Legacy values map as follows: `CONDITIONAL` to `CONFIRMED_COMPATIBLE`, `YES` to `CONFIRMED_COMPATIBLE`, `NO` to `INCOMPATIBLE`, `UNKNOWN` to `COMPATIBILITY_UNKNOWN`, `NO_EVIDENCE` to `COMPATIBILITY_UNKNOWN`.

`component_resale_prices` is new, with 17 fields. It uses `device_id = NOT_DEVICE_SPECIFIC` where a price band cannot honestly be tied to one model, and `unit_basis` of `PER_PART`, `PER_KG` or `PER_UNIT` because scrap rates are quoted by weight, by unit and sometimes both.

`repair_prices` is new, with 19 fields. `price_basis` distinguishes `PUBLISHED_LIST_PRICE`, `PUBLISHED_PROGRAMME_PRICE`, `PUBLISHED_RATE_CARD`, `PUBLISHED_RANGE_ACROSS_MODELS` and `ADVERTISED_STARTING_PRICE`. Both `price_min_inr` and `price_max_inr` exist even where they are equal, so consumers never have to special-case a single-point price.

---

## 10. Verification status of Phase 2 data

Verification follows the same definitions used in Phase 1. `VERIFIED_MULTIPLE_SOURCES` means two or more independent sources corroborate; `PARTIALLY_VERIFIED` means a single source observation on its own page; `THIRD_PARTY_ONLY` means an aggregator, blog or forum claim; `PENDING_VERIFICATION` is recorded but unevidenced; `NOT_FOUND` means searched and absent.

In `component_compatibility`, the split is 8 partially verified, 4 verified official, 3 not found, 2 third-party only, 1 multi-source and 1 pending. The three `NOT_FOUND` rows are negative findings stored on purpose.

Two deliberate weaknesses are visible in the data rather than hidden. The Pixel 9a calibration failure rests on one user report at low confidence. The iTweak range is a single provider's self-published span across its whole catalogue. Both are included because the brief asks for evidence where it exists and clear labelling where it is thin, not for a dataset that looks uniformly strong.

---

## 11. Research gaps opened in Phase 2

Ten gaps were added, GAP032 to GAP041. Four matter most for product decisions.

- **GAP032** — Samsung India's part prices sit behind an interactive selector and could not be captured. ReLoop can show Samsung service prices but not genuine part prices.
- **GAP034** — no Indian source publishes completed-sale prices for used components, so used-part values are asking prices and will overstate realisable value. Marked blocking.
- **GAP036** — scrap rates diverge by more than an order of magnitude. Marked blocking.
- **GAP037** — no pairing or serialisation documentation exists for Xiaomi, Realme, Vivo, Oppo or OnePlus in India, recorded as `NOT_FOUND` so the absence is not mistaken for permissiveness.

The remainder cover Google genuine parts not being sold in India, the absence of any used-part grade standard, Samsung India lacking a calibration matrix, the Pixel 9a single report, Motorola's flat labour card, and used-part battery health never being disclosed.

---

## 12. GAP027 was not closed, and moves to Phase 3

The Phase 1 report stated that Phase 2 would close GAP027, the device specification and model number verification pass. It did not, and this report says so directly rather than leaving the earlier commitment unaddressed.

The reason is deliberate. Phase 2 was fully absorbed by ReParts, which is a large workstream in its own right: four rebuilt or new schemas, 110 component prices, 41 repair prices, 31 component values, 19 compatibility records and 37 new sources. A specification pass run alongside it would have been a half-done pass over 28 devices with `NOT_FOUND` release years and specifications, and half-verified specification data is worse than clearly missing specification data because it looks trustworthy.

One partial gain did come for free. Motorola's official price list supplied confirmed model numbers for six devices, which is why DEV034 to DEV039 now carry them. That reduces the gap slightly without pretending to close it.

GAP027 is therefore re-scoped to Phase 3 and restated in the gap list as GAP041, with the explicit instruction that it be run as a dedicated pass against manufacturer support pages, prioritised by resale value and repair volume.

---

## 13. Integration recommendations

1. Never subtract a part price from a repair price without normalising tax basis first. The Apple case in section 3 is exactly how a plausible headline becomes a false product claim.
2. Display `provider_tier` wherever a repair price appears. An official Samsung price and a third-party shop price are not the same kind of number.
3. Treat `COMPATIBILITY_UNKNOWN` as unknown in the UI, never as compatible by default. Ten of 19 compatibility records sit there.
4. Show the grade alongside any component price. A ₹10,000 iPhone 15 screen and a ₹26,500 one are different products, and `component_grade` is what distinguishes them.
5. Keep scrap value out of any repair-or-recycle calculation until GAP036 is resolved. The current spread is too wide to support a recommendation.
6. Surface calibration and pairing restrictions as compatibility facts at the point of part selection, not as warnings after the fact. A part that fits and then disables Face ID or a fingerprint sensor is not a compatible part.
7. Where `tax_note` is `NOT_STATED`, as on Samsung and several third-party rows, do not infer tax treatment. The field exists to carry that uncertainty into the interface.

---

## 14. Sources

All sources are registered in `sources_registry.csv` with identifiers S001–S212. The principal sources for this phase:

- Apple Self Service Repair India pricing: [Gadgets Now](https://gadgetsnow.indiatimes.com/tech-news/apple-opens-self-service-repair-in-india-what-the-parts-cost/articleshow/136814012.cms), [Techlomedia](https://techlomedia.in/2026/12/apple-opens-genuine-iphone-parts-sales-to-independent-repair-shops-in-india-128920/), [Smartprix](https://www.smartprix.com/bytes/apple-self-service-repair-in-india-is-here-and-it-makes-little-sense/), [Financial Express](https://www.financialexpress.com/life/technology-home-repair-or-service-center-which-is-the-cheaper-way-to-repair-your-iphone-4413945/), [Geekman](https://www.geekman.in/apple-self-service-repair-india-price/)
- Apple official: [Repair Assistant](https://support.apple.com/en-gb/120579), [genuine batteries](https://support.apple.com/en-gb/103269)
- Parts pairing and calibration: [iFixit on parts pairing](https://www.ifixit.com/News/69320/how-parts-pairing-kills-independent-repair), [iFixit on battery locking](https://www.ifixit.com/News/32343/apple-is-locking-batteries-to-iphones-now), [iFixit Answers iPhone 13 battery](https://www.ifixit.com/Answers/View/984891/Unverified+battery+in+iPhone+13), [Google Pixel calibration](https://support.google.com/pixelphone/answer/13537318), [Pixel 9a calibration thread](https://support.google.com/pixelphone/thread/481562181/), [Samsung US S25 calibration](https://www.samsung.com/us/support/answer/ANS10010034/)
- Repair providers: [Aptronix](https://portal.aptronixindia.com/service/replacement-charges), [iTweak](https://www.itweak.in/iphone-repair-services/screen), [Instafixx](https://instafixx.com/iphone-screen-replacement/), [HelloRE](https://hellore.in/blogs/iphone-screen-replacement-cost-original-vs-copy), [Gadxy](https://gadxy.com/phone-screen-replacement-cost-india/)
- Manufacturers: [Samsung repair cost](https://www.samsung.com/in/support/repair-cost/), [Samsung Screen Fix+](https://www.samsung.com/in/care-pack/smartphones-care-pack/), [Samsung spare part pricing](https://www.samsung.com/in/support/spare-part-pricing-list-for-repair/), [Samsung India self-repair](https://www.samsung.com/in/support/self-repair/), [Motorola India parts price list](https://en-in.support.motorola.com/app/answers/detail/a_id/133816/~/india-out-of-warranty-parts-price-list)
- Parts pricing and grading: [Repairfully](https://www.repairfully.com/spare-parts-price-guide), [TheSaral parts](https://thesaral.com/mobile-repair-shop/mobile-parts-prices), [TheSaral original vs copy](https://thesaral.com/mobile-repair-shop/original-vs-copy-mobile-screen), [ResellBazaar](https://resellbazaar.in/how-to-identify-a-duplicate-display-in-used-mobiles/), [Dhanlaxmi Telecom](https://www.dhanlaxmitelecom.com/iphone-display.html), [Apple Parts India](https://appleparts.in/collections/iphone-display), [Bomcoo](https://bomcoo.com/collection/mobile-screens/apple-screens/), [SparesX](https://www.sparesx.com/), [MTools wholesale](https://mtools.co.in/2026/05/22/wholesale-mobile-spare-parts/)
- Scrap and e-waste: [National Recycling](https://www.nationalrecycling.in/blog/e-waste-scrap-rate-india-pcb-server-laptop/), [Steel Baba](https://steel-baba.com/e-waste-scrap-rate-today/), [Recycle Expert](https://recycleexpert.in/pricing), [ScrapX Trade](http://scrapxtrade.com/today-motherboards-circuit-boards-price), [Vardhan Metals](https://www.vardhanmetals.com/), [Today Price Rates](https://resale.todaypricerates.com/old-mobile-phone-scrap-price), [Cavro](https://cavro.in/service/recycle-electronics), [KZS Malik Scrap](https://www.kzsmalikscrap.in/scrap-rates)
