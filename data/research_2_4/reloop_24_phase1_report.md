# ReLoop 2.4 — Phase 1 Report
## Schema migration, device master expansion, and Indian resale prices

**Research date:** 27 December 2026 · **Currency:** INR · **Geography:** India, Delhi NCR prioritised
**Status:** Phase 1 of 4 complete. Delivered in phases because the brief's full scope — five product categories, nine new datasets, expanded DataSafe scenarios and video verification — cannot be completed to this evidentiary standard in a single pass.

---

## 1. What this phase delivers

The brief flagged resale pricing as the most important gap, because without it ReLoop cannot compare repair, resale, reuse and recycling. That is what this phase builds.

| Dataset | Before | After | Change |
|---|---|---|---|
| `device_resale_prices.csv` | absent | 68 | New dataset, 29 devices, five listing types |
| `device_master.csv` | 5 | 33 | 28 devices added, schema migrated to 2.4 |
| `sources_registry.csv` | 120 | 165 | 45 sources added, schema migrated to 2.4 |
| `research_gaps.csv` | 26 | 31 | Five gaps added, three of them about price evidence |
| `missing_model_categories.csv` | absent | 0 | Submission schema created, intentionally empty |

Two schemas changed shape rather than just growing. `device_master` gained `subcategory`, `region`, `operating_system`, `storage_options` and `battery_type`, and `key_specs` was renamed `key_specifications`. `sources_registry` was rebuilt to the 2.4 field list, with `publisher` becoming `organisation`, `url` becoming `source_url` and `date_accessed` becoming `access_date`. All existing IDs were preserved, so nothing that referenced `DEV001` or `S001` breaks.

---

## 2. The resale price findings

Eighteen months of Indian resale data would be a different project. What this phase establishes is the structure of the market and the honest limits of its evidence, and that turns out to matter more than a longer list of numbers.

### Four different numbers wear the same label

The single most important finding is that "the resale price" of a phone is four different figures, and mixing them produces nonsense. A Galaxy S23 in good condition is worth about ₹24,970 to one buyback platform ([NearbyPhones](https://nearbyphones.com/blog/samsung-galaxy-s23-second-hand-price)), about ₹29,500 to another ([ReUz](https://www.reuz.in/articles/galaxy-s23-resale-value-india-2026-sell-before-updates-end/)), and sells refurbished for about ₹36,000 in grade A condition ([WorthyTen](https://worthyten.com/buy/product/samsung-galaxy-s23)). Those are not competing estimates of one number. They are the buyback offer, the peer-to-peer value and the refurbished retail price, and each answers a different question.

The dataset therefore carries an explicit `listing_or_sale_type` on every row: 32 buyback platform quotes, 23 refurbished retail asking prices, 5 peer-to-peer asking prices, 4 third-party estimates and 4 used-retail asking prices. ReLoop can now show a user what a platform will pay, what a refurbisher will charge, and what a private buyer might pay, without pretending those are the same measurement.

### Asking prices are not sales, and the dataset says so

Not one record in this dataset is a completed transaction. Every figure is either a quote or an asking price. This is recorded as a blocking research gap rather than glossed over, because no amount of further public research is likely to produce reliable realised prices in this market ([GAP028](https://www.cashify.in/sell-old-mobile-phone)). Peer-to-peer listings are marked `THIRD_PARTY_ONLY` with low confidence for exactly this reason, since an OLX asking price tells you what a seller hopes for and nothing about what anyone paid ([OLX](https://www.olx.in/en-in/mobile-phones_c1453/q-samsung-galaxy-s23?filter=make_eq_samsung)).

### Two conflicts were preserved rather than resolved

One buyback platform quotes a Galaxy S23 at ₹58,000 in like-new condition and ₹43,500 in good condition, roughly double what two other platforms quote for the same model and storage ([Contreat](https://www.contreat.in/blog/samsung-galaxy-resale-value-india)). The same platform's Galaxy S22 figure sits comfortably in line with everyone else's, which suggests the outlier is model-specific rather than a platform-wide bias, but the source does not explain it. Both figures are recorded at low confidence with the discrepancy stated in the record.

Cashify likewise lists an iPhone 15 refurbished unit at ₹44,699 on its sale page and ₹51,299 for a graded Good unit on a product page, observed a day apart. Different grades and promotions plausibly explain it. The sources do not say so, so both are kept.

Averaging these conflicts would have produced clean-looking numbers that no source supports. Keeping them means ReLoop can show its users a range and be right, rather than a midpoint and be wrong.

### Condition actually scales, and now there is evidence for it

For most devices the market publishes only a single figure, which makes condition impossible to model. Two sources break that open. GetInMobiles publishes a full ladder for the Galaxy S23, from ₹14,500 to ₹17,600 in very good condition down to ₹2,600 to ₹3,200 for a device that does not switch on ([GetInMobiles](https://getinmobiles.com/sell-old-phone/samsung-galaxy-s23)), and is explicit that it is an estimate rather than an offer and that it does not buy phones, which is why it carries low confidence. WorthyTen publishes tested units in grades A, B and C at ₹36,000, ₹31,900 and ₹29,900 on a single page, which is the cleanest condition-scaling evidence in the dataset.

Sells24 publishes paired columns for best price and cracked screen across hundreds of models, giving a direct screen-damage discount per device. An OnePlus 13 drops from ₹41,150 to ₹22,000 on a cracked screen, a 47 percent reduction ([Sells24](https://sells24.in/resale-value)). That is the kind of relationship ReLoop's assessment engine can actually use.

The dead-device tier matters too. A non-functional Galaxy S23 still carries ₹2,600 to ₹3,200, which is component-recovery residual rather than zero, and that figure is what makes a recycle-versus-dismantle comparison possible at all.

### Storage adds surprisingly little at resale

Because the same source prices variants separately, the dataset can quantify it. A Galaxy S23 Ultra gains only ₹2,990 going from 256GB to 1TB, while an iPhone 15 gains ₹1,620 going from 128GB to 256GB. Storage is a weak price lever on the second-hand market, which is worth knowing before ReLoop advises a user that a larger-storage device is worth materially more.

### Feature phones are a different economics entirely

A JioPhone retails around ₹1,500 and carries an approximate buyback value of ₹600 ([Cashify](https://www.cashify.in/jio-phone-price-in-india)), with a forum account putting retailer offers at ₹200 to ₹300 ([Reddit](https://www.reddit.com/r/indiasocial/comments/14j9x7t/has_anyone_tried_exchanging_jiophonejiophone/)). A used Nokia 105 trades between ₹500 and ₹900 peer-to-peer, with a warranty-backed pre-owned unit at ₹999 ([Zoneofdeals](https://zoneofdeals.com/product-category/mobile/?min_price=0&max_price=1000)).

The practical consequence for ReLoop is that resale is almost never the right recommendation for a feature phone. The residual value does not cover the handling cost, which points users toward reuse, donation or recycling instead. That is a genuine decision-matrix input derived from evidence rather than assumption.

---

## 3. Where the device master is honestly weak

Twenty-eight devices were added, and most of them carry `NOT_FOUND` for release year, model number and specifications. This is deliberate and worth explaining plainly.

Resale platforms name a device and price it, but they publish no specifications. So for a device like the OnePlus 12, the evidence establishes that it exists and what it resells for, and establishes nothing about its release year or model number. Filling those fields from memory would have been easy and would have violated the brief's central rule.

Six devices did get proper sourcing because a specification source happened to be available. The iPhone 12, 13, 14 and 11 release dates come from a single comparison table giving all four ([Gadgets 360](https://www.gadgets360.com/compare-iphone-14-110686-vs-iphone-13-104055-vs-iphone-12-97670-vs-apple-iphone-11-91110)), the iPhone 11 model number A2221 comes from a product page specification block, and the Galaxy S24 Ultra and S22 launch years come from Samsung's own India newsroom releases ([Samsung S24](https://news.samsung.com/in/samsung-ushers-in-mobile-ai-era-launches-galaxy-s24-series-in-india-pre-book-now-for-exciting-offers), [Samsung S22](https://news.samsung.com/in/samsung-india-announces-exciting-pre-book-offers-for-galaxy-s22-series)).

That gap is recorded as `GAP027` with a concrete remediation step: a dedicated specification pass against manufacturer support pages, prioritised by resale value. It is the first task of Phase 2.

---

## 4. Data dictionary for what changed

### `device_resale_prices.csv`

| Field | Meaning and controlled values |
|---|---|
| `valuation_id` | Stable ID, RSL prefix |
| `device_id` | Joins to `device_master` |
| `storage_or_configuration` | Storage or spec string as the source states it; `NOT_SPECIFIED` where absent |
| `condition_grade` | Excellent, Good, Fair, Damaged, Non-functional, or `NOT_SPECIFIED`. Never inferred where the source is silent |
| `battery_condition` | `NOT_SPECIFIED` on every row; no source disclosed battery health |
| `functional_status` | Fully functional, cracked screen but functional, does not switch on |
| `resale_price_min_inr` / `max_inr` | Observed range. Equal values mean a single observed figure, not a range |
| `typical_resale_price_inr` | Observed figure where one exists; arithmetic midpoint of the stated range where only a range exists, and the notes say so |
| `listing_or_sale_type` | BUYBACK_PLATFORM_QUOTE, REFURBISHED_RETAIL_ASKING, USED_RETAIL_ASKING, PEER_TO_PEER_ASKING_PRICE, THIRD_PARTY_ESTIMATE |
| `date_observed` | Date the price was seen, not the research date |
| `verification_status` | PARTIALLY_VERIFIED for a price seen on the source's own page; THIRD_PARTY_ONLY for forum, aggregator or tracker data |

The `listing_or_sale_type` field carries most of the meaning in this dataset. Any consumer of this data must filter on it before comparing figures.

### `sources_registry.csv`

`reliability_level` now distinguishes MANUFACTURER, GOVERNMENT_REGULATOR, COMMERCIAL_PLATFORM, USER_GENERATED_LISTING, INDEPENDENT_PUBLICATION and AGGREGATOR. Where a source is user-generated, such as OLX or Reddit, that is stated rather than smoothed over, because it changes what the record can support.

### `missing_model_categories.csv`

Created with its full field set and zero rows. This is a submission intake schema, so populating it would require inventing user requests. The review workflow is specified rather than demonstrated: a submission enters as `PENDING_REVIEW`, becomes `ACCEPTED_FOR_RESEARCH` once a researcher confirms the model exists, then `CONVERTED_TO_DEVICE` when a verified record is created, with the resulting `device_id` recorded. Rejections carry a reason. No submission should ever request passwords, IMEI, serial numbers or personal files, and the schema deliberately has no field for them.

---

## 5. Unverified and weak records

Being specific about which records are weak is more useful than a general disclaimer.

Nine resale records are `THIRD_PARTY_ONLY`. These are the five OLX asking prices, the Reddit JioPhone anecdote, the Bids44 aggregator figure, the PriceHistory-tracked Amazon Renewed listing, and the GetInMobiles estimates.

The weakest individual record is the Oppo Reno 10 at ₹11,000, which comes from an aggregator list giving a "from" price with no stated condition, storage or methodology ([Bids44](https://pricecheck.bids44.com/categories/phones/)). It exists to show the low end of what circulates as price data, not because it is trustworthy.

Four device records are `PARTIALLY_VERIFIED` at low confidence because the device was identified only through a commercial listing with no specification evidence: OnePlus 12, OnePlus 13, Vivo X200 and Nothing Phone (2a). They are usable for pricing and not usable for specifications.

One date anomaly is flagged in the data rather than corrected: the Redmi Note 13 5G buyback quote was observed in February 2026, ten months before the rest of the snapshot, so it should be treated as stale.

---

## 6. Missing information

Five gaps were added. The three that matter for ReLoop's near-term capability:

No completed-transaction prices exist in the dataset, and this is a structurally blocking gap rather than an oversight (`GAP028`).

Battery condition is disclosed nowhere, so no battery-adjusted pricing model is possible yet (`GAP030`). Every row records `NOT_SPECIFIED` rather than a guess.

Kobo has no Indian second-hand market evidence at all, only new-unit pricing from the manufacturer's launch announcement ([Rakuten](https://global.rakuten.com/corp/news/press/2023/1101_03.html?year=2023&month=11&category=ec)). Kindle data exists and is reasonably strong, which makes it tempting to generalise across e-readers; the dataset refuses to.

---

## 7. Recommendations for integrating this into ReLoop 2.4

**Filter on `listing_or_sale_type` before doing any arithmetic.** This is the single most important integration rule. Comparing a buyback quote with a refurbished retail price will make ReLoop's advice wrong in a consistent, believable direction, which is the worst kind of error.

**Show ranges, not midpoints, and attribute the platform.** Given the twofold spread on the Galaxy S23, a single number would misrepresent the market. Showing "₹24,970 to ₹29,500 across buyback platforms, ₹36,000 refurbished retail" is both more honest and more useful, because it tells a user that shopping the device around is worth real money.

**Carry `date_observed` into the interface.** Indian resale prices move, and the February 2026 Redmi figure in a December 2026 dataset is the proof. A price shown without its date invites a user to treat it as current.

**Treat feature phones as a reuse-or-recycle decision, not a resale decision.** The evidence supports this directly rather than by inference: residual value is a few hundred rupees against a handling cost that exceeds it.

**Use the damaged and non-functional tiers to power the assessment engine.** The cracked-screen and dead-device figures are what let ReLoop compare repairing a device against selling it damaged, and they already exist for several models. Where they do not exist, the correct behaviour is to say the comparison cannot be made, not to interpolate.

**Do not treat `NOT_FOUND` specifications as an invitation to fill them in at the application layer.** If the device master says a release year is unknown, that is a statement about the evidence, and ReLoop should surface less specification detail rather than invent plausible values.

---

## 8. Remaining phases

Phase 2 covers ReParts: component records, compatibility, component resale values, repair prices, and the specification verification pass that closes `GAP027`.

Phase 3 covers the DataSafe expansion: scenario records across the fifteen condition and access situations in the brief, the condition matrix, and verified official video tutorials including feature phone and e-reader procedures.

Phase 4 covers the missing-model workflow population, the handover verification record structure, and the consolidated executive summary, methodology, data dictionary and unverified-records register across the whole 2.4 programme.

---

## Sources

Full provenance for every source is in `sources_registry.csv`, including reliability level and access date. Primary sources for this phase:

- [NearbyPhones, Samsung Galaxy S23 second-hand price](https://nearbyphones.com/blog/samsung-galaxy-s23-second-hand-price)
- [NearbyPhones, second-hand Samsung price list](https://nearbyphones.com/blog/second-hand-samsung-price-india)
- [NearbyPhones, used Android phone price list](https://nearbyphones.com/blog/used-android-phone-price-list-india)
- [ReUz, Galaxy S23 resale value India](https://www.reuz.in/articles/galaxy-s23-resale-value-india-2026-sell-before-updates-end/)
- [GetInMobiles, Samsung Galaxy S23 resale value](https://getinmobiles.com/sell-old-phone/samsung-galaxy-s23)
- [WorthyTen, second hand Samsung Galaxy S23](https://worthyten.com/buy/product/samsung-galaxy-s23)
- [Contreat, Samsung Galaxy resale value](https://www.contreat.in/blog/samsung-galaxy-resale-value-india)
- [Sells24, best resale value phones](https://sells24.in/resale-value)
- [Cashify, sell old mobile phone](https://www.cashify.in/sell-old-mobile-phone)
- [Cashify, refurbished mobile phones sale](https://www.cashify.in/buy-refurbished-mobile-phones-sale)
- [Cashify, Jio Phone price in India](https://www.cashify.in/jio-phone-price-in-india)
- [OLX, second hand Samsung Galaxy S23](https://www.olx.in/en-in/mobile-phones_c1453/q-samsung-galaxy-s23?filter=make_eq_samsung)
- [OLX, second hand keypad mobile phones](https://www.olx.in/mobile-phones_c1453/q-keypad-mobile-phone)
- [Zoneofdeals, pre-owned mobiles](https://zoneofdeals.com/product-category/mobile/?min_price=0&max_price=1000)
- [Reboot, refurbished Dell laptops](https://estore.reboot.co.in/collections/refurbished-dell-laptop)
- [Sollabs Tech, used laptop price guide India](https://www.sollabstech.com/blog/used-laptop-price-india)
- [Gadgets 360, iPhone 14 vs 13 vs 12 vs 11 comparison](https://www.gadgets360.com/compare-iphone-14-110686-vs-iphone-13-104055-vs-iphone-12-97670-vs-apple-iphone-11-91110)
- [Samsung Newsroom India, Galaxy S24 series launch](https://news.samsung.com/in/samsung-ushers-in-mobile-ai-era-launches-galaxy-s24-series-in-india-pre-book-now-for-exciting-offers)
- [Samsung Newsroom India, Galaxy S22 pre-book offers](https://news.samsung.com/in/samsung-india-announces-exciting-pre-book-offers-for-galaxy-s22-series)
- [Rakuten, Kobo launches in India](https://global.rakuten.com/corp/news/press/2023/1101_03.html?year=2023&month=11&category=ec)
