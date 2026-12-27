# ReLoop 2.3 — Deep Research Phase 1
## DataSafe, ReParts and Indian market evidence

**Prepared for:** ReLoop (https://roaring-dolphin-e32a67.netlify.app/ · https://github.com/ateebalam/RELOOP)
**Research date:** 27 December 2026
**Geographic focus:** India, with Delhi NCR prioritised · **Currency:** INR · **Languages:** English and Hindi-source availability noted where relevant
**Status:** Phase 1 of a phased delivery. Every claim below is traceable to a source in `sources_registry.csv`. Where evidence was not found, the dataset says `NOT_FOUND` rather than filling the gap with a guess.

---

## 1. What this phase delivers

Fourteen datasets plus JSON mirrors, built to the required filenames, with consistent IDs (`DEV`, `VAR`, `CMP`, `PRC`, `CMPAT`, `TST`, `DSG`, `SCN`, `VID`, `PRV`, `TUT`, `RES`, `SRC`, `GAP`). Every record carries a source URL, source type, date researched, verification status, confidence and research notes.

| File | Records | Coverage in this phase |
|---|---|---|
| `sources_registry.csv` | 66 | All sources used, classified and dated |
| `datasafe_device_guides.csv` | 26 | Samsung, Apple, Google, OnePlus, Xiaomi, realme, vivo, Motorola, Nothing, OPPO (partial), Windows, storage |
| `datasafe_condition_matrix.csv` | 14 | Scenarios A–N from working-unlocked to destroy-only |
| `datasafe_video_tutorials.csv` | 7 | 5 official channel videos, 2 third-party repair videos |
| `datasafe_providers.csv` | 7 | 5 profiled, 2 recorded as `NOT_FOUND` |
| `device_master.csv` | 5 | iPhone 15 / 15 Plus / 15 Pro Max, Galaxy S24, Pixel 9a |
| `device_variants.csv` | 6 | Apple A-number variants, Samsung India vs global SKU |
| `device_components.csv` | 8 | Component-level records with part numbers explicitly `NOT_FOUND` where unpublished |
| `component_compatibility.csv` | 5 | Including deliberate negative findings |
| `component_prices.csv` | 70 | Samsung India official service repair prices, INR |
| `component_testing_methods.csv` | 6 | Battery safety, display calibration, storage verification |
| `repair_tutorials.csv` | 11 | iFixit guides across phones and laptops |
| `provider_research.csv` | 6 | Provider logistics, pickup and OEM take-back |
| `research_gaps.csv` | 16 | Each gap with impact and a suggested next step |

Not delivered in this phase, and recorded as gaps rather than approximated: Apple India repair pricing, Indian component purchase prices, per-model coverage across all 34 categories, and the P5–P7 categories beyond Apple Watch.

---

## 2. The most important finding: a factory reset is not a sanitisation claim

This single distinction should shape how ReLoop describes DataSafe to customers.

NIST defines media sanitisation as a process that renders access to target data infeasible for a defined level of effort, and SP 800-88 Rev. 2 — finalised on 26 September 2025 — remains the governing framework ([NIST CSRC](https://csrc.nist.gov/pubs/sp/800/88/r2/final)). IEEE 2883-2022 covers the same ground for storage specifically ([IEEE SA](https://standards.ieee.org/ieee/142/10277/)).

Vendors themselves are careful about this. Xiaomi's security white paper states that an ordinary factory reset does not guarantee thorough physical erasure and offers a format option that overwrites storage ([Xiaomi MIUI 12 Security White Paper](https://trust.mi.com/pdf/MIUI12_Security_White_Paper.pdf)). On the storage side, a joint TCG and NVM Express paper records that NIST SP 800-88r1 classifies the ATA Security Erase command as Clear level, not Purge ([TCG/NVMe white paper](https://nvmexpress.org/wp-content/uploads/TCGandNVMe_Joint_White_Paper-TCG_Storage_Opal_and_NVMe_FINAL.pdf)). For NVMe drives, the Sanitize command defines Block Erase, Crypto Erase and Overwrite actions, where Crypto Erase destroys the media encryption key ([NVMe Base Specification 2.0a](https://nvmexpress.org/wp-content/uploads/NVMe-NVM-Express-2.0a-2021.07.26-Ratified.pdf)).

Two operational consequences for ReLoop:

1. A consumer factory reset should be described as a logical erase performed to the manufacturer's documented procedure, with the verification method stated. It should not be described as certified sanitisation.
2. Flash storage must never be treated like magnetic media. Degaussing is not a universal solution and does nothing useful for SSDs; the standards above already define the correct mechanisms.

---

## 3. DataSafe: what the platform and vendor documentation actually supports

Apple's pre-sale guidance is the clearest of the vendors reviewed: back up, sign out of iCloud and the App Store, then use Erase All Content and Settings, which turns off Find My and Activation Lock, and note that content is not deleted from iCloud by erasing the device ([Apple, en-in](https://support.apple.com/en-in/109511)). Apple Watch is a distinct case: unpairing removes Activation Lock, while erasing the watch alone does not ([Apple](https://support.apple.com/en-us/108372)).

Samsung documents the reset path as Settings > General management > Reset > Factory data reset, with a Samsung account password required at the final step when an account is signed in ([Samsung US](https://www.samsung.com/us/support/answer/ANS00062029/)), with an India-localised version on Samsung India support ([Samsung India](https://www.samsung.com/in/support/mobile-devices/samsung-galaxy-mobile-how-to-perform-a-factory-reset/)). Google documents Settings > System > Reset options > Erase all data for Pixel ([Google](https://support.google.com/pixelphone/answer/4596836)) and a Fastboot recovery wipe for devices that cannot boot ([Google](https://support.google.com/pixelphone/answer/16493042)). Factory Reset Protection means a device can be wiped and still be unusable without the previous owner's account, which is why the matrix treats the locked-device scenario as an ownership problem, not a technical one ([Google FRP](https://support.google.com/android/answer/9459346)).

The condition matrix in `datasafe_condition_matrix.csv` encodes this as 14 scenarios. Its most useful contributions are the honest negative answers: for a device with no working display, no erasure can be confirmed without functional access or a certificate; for a swollen battery, data handling is deferred entirely until the battery is made safe by a professional; for a device locked to a previous owner, the only correct answer is legitimate owner release.

---

## 4. Indian price evidence: real, but narrower than it looks

Samsung India publishes recommended retail repair prices inclusive of parts and labour, with GST extra, across its Galaxy range ([Samsung India repair cost](https://www.samsung.com/in/support/repair-cost/)). These were captured for 14 models and 5 service lines each — screen, screen module, battery, camera, back cover — giving 70 INR price records.

Examples of the spread that matters for ReLoop economics: a Galaxy S24 screen repair is priced at ₹9,730 while the screen module is ₹15,270, and the battery is ₹3,730. A Galaxy S23 screen repair is ₹20,330 against ₹22,950 for the module. Across the S22, S23, S24 and S25 generations the battery service line sits roughly between ₹2,350 and ₹4,340.

These are service prices, not component purchase prices, and the dataset labels them as `OFFICIAL_SERVICE_REPAIR_PRICE_INR` for exactly that reason. They are defensible as an upper bound on what a repair is worth to a customer, and indefensible as a ReParts parts cost.

Apple India pricing could not be obtained: the Apple repair price pages are client-rendered and returned no price data to a static fetch. No foreign Apple price was substituted, and no Apple INR figure appears anywhere in the datasets.

---

## 5. Component compatibility: the default answer is "not established"

The brief's warning against assuming compatibility from physical similarity turned out to be the right posture. The clearest documented restriction is Apple's: after replacing an iPhone 15 display, Apple's Repair Assistant is used to calibrate it, so a physically fitting screen is not automatically fully functional ([iFixit, iPhone 15 screen](https://www.ifixit.com/Guide/iPhone+15+Screen+Replacement/165669)). Samsung's Indian price list separately prices "screen" and "screen module" as distinct service items, which shows the parts are not interchangeable by definition even though the price page does not say what each contains.

Beyond that, cross-model compatibility evidence was not found for any pair examined. Those records are stored as explicit negatives with `NO_EVIDENCE` rather than being omitted, so that the absence is visible in the data rather than silently assumed either way.

---

## 6. Providers: capability is documented, certification is self-declared

Delhi NCR has real, documented data destruction capability. Namo eWaste Management names its erasure software (Blancco), offers degaussing and hard drive shredding to under 5 mm, and lists facilities at Mathura Road Faridabad, Golf Course Road Gurugram and a registered office in Kalkaji, South Delhi ([Namo](https://namoewaste.com/what-we-do/)). EWRI operates from Okhla Industrial Area Phase-I, New Delhi, and advertises a data sanitisation service line alongside collection, dismantling and recycling ([EWRI](https://www.ewri.in/data-sanitization/)).

The critical caveat is recorded in `certification_evidence_level` for every provider: R2v3, ISO and CPCB/MPCB authorisation claims are self-declared on provider websites and were not checked against certification body or regulator records. RecycleKaro, for example, states it is a CPCB and MPCB authorised R4 recycler, with its facility in Palghar, Maharashtra rather than NCR ([RecycleKaro](https://www.recyclekaro.com/)). No certificate number, validity date or registration was verified, and none has been invented. TES-AMM India and Cerebra could not be verified at all and are stored as `NOT_FOUND`.

---

## 7. Video evidence: two confirmed, five not

Only two tutorial videos were confirmed by opening the actual watch page: Samsung Care's backup-and-reset walkthrough, published 2 May 2025 at 1:35 ([Samsung Care](https://www.youtube.com/watch?v=_suNvXPzRBM)), and Apple Support's iPhone erase video, published 20 November 2024 at 4:27 ([Apple Support](https://www.youtube.com/watch?v=tA5KwJ8XoYw)). Both matched the described task.

The remaining five — Samsung India's Galaxy S23 Ultra reset, Samsung Australia's reset video, Apple's trade-in preparation video, and two iFixit battery videos — carry `PARTIALLY_VERIFIED` because their channel, date and duration come from search index metadata rather than a page visit. No official Google, OnePlus, Xiaomi, realme or vivo reset video was verified, and the datasets do not claim that none exists.

---

## 8. Recommendations for integrating this into ReLoop

**Data model.** Use `device_master` and `device_variants` as the canonical device table, keyed by model code, and treat the A-number and SKU variants as separate rows so that parts and prices attach at the right granularity. The `device_components` and `component_prices` split keeps a service price from being mistaken for a parts cost, which is the most likely source of margin error in ReParts.

**Trust surfacing.** Every record already carries `verification_status` and `confidence`. Showing that badge in the UI — for example "Samsung official", "verified across multiple sources", "third party only", "not found" — converts the research discipline into a visible product differentiator rather than hidden metadata.

**DataSafe flow.** Drive the customer journey from `datasafe_condition_matrix`. The scenario ID is the routing key: A and B go to a self-service guide, C goes to repair-then-reset, D through H go to a professional assessment or certified destruction path, I and J go to ownership release, and N goes to a destruction partner. The `must_avoid` field should be rendered as inline warnings, not buried in documentation.

**Claims discipline.** Because reset is not sanitisation, keep three distinct labels in the product: "Factory reset completed per manufacturer procedure", "Sanitisation with certificate", and "Physically destroyed with certificate". Never let the first be displayed as the second.

**Provider onboarding.** Require certificate numbers and validity dates before any provider is shown as certified. Until then, display the capability claim with its self-declared status, which is what the dataset already encodes.

**Priority for phase 2.** In order: Apple India service pricing and Indian component purchase prices (both block ReParts margin work), per-model reset coverage for the highest-volume Indian models, certification verification for the two NCR providers, then the P3 laptop and storage workstreams.

---

## 9. Known gaps

Sixteen gaps are itemised in `research_gaps.csv`. The four that most constrain ReLoop right now:

1. No verified Indian component purchase prices, and no Apple India repair prices. Both are marked blocking for ReParts pricing.
2. Compatibility and parts-pairing policy verified for Apple displays only, and only via iFixit. Samsung and other brands remain unverified.
3. Provider certifications unverified against R2/SERI and CPCB records.
4. Seven brands named in the brief have no official reset documentation captured, and the P5–P7 categories are effectively unstarted.

Each of these is a research task with a stated next step, not a permanent limitation.

---

### Source index

All 66 sources, with publisher, type, URL, access date and verification status, are listed in `sources_registry.csv`. The principal ones are linked inline above: [NIST SP 800-88r2](https://csrc.nist.gov/pubs/sp/800/88/r2/final), [IEEE 2883-2022](https://standards.ieee.org/ieee/142/10277/), [NVMe Base Specification](https://nvmexpress.org/wp-content/uploads/NVMe-NVM-Express-2.0a-2021.07.26-Ratified.pdf), [TCG/NVMe white paper](https://nvmexpress.org/wp-content/uploads/TCGandNVMe_Joint_White_Paper-TCG_Storage_Opal_and_NVMe_FINAL.pdf), [Samsung India repair cost](https://www.samsung.com/in/support/repair-cost/), [Apple pre-sale guidance](https://support.apple.com/en-in/109511), [Google Pixel reset](https://support.google.com/pixelphone/answer/4596836), [Xiaomi security white paper](https://trust.mi.com/pdf/MIUI12_Security_White_Paper.pdf), [Namo eWaste](https://namoewaste.com/what-we-do/), [EWRI](https://www.ewri.in/data-sanitization/), [RecycleKaro](https://www.recyclekaro.com/).
