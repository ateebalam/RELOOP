# ReLoop 2.3 — Deep Research Phase 2
## Apple India parts pricing, OEM sanitisation depth, and provider verification

**Research date:** 27 December 2026 · **Currency:** INR · **Geography:** India, Delhi NCR prioritised
**Status:** Phase 2 complete. All records are merged into the same 14 datasets delivered in Phase 1, so there is one coherent set rather than two parallel versions. Every new row carries its own source, verification status and confidence.

---

## 1. What changed

| Dataset | Phase 1 | Phase 2 | What was added |
|---|---|---|---|
| `sources_registry.csv` | 66 | 96 | 30 new sources, including regulator records and OEM sanitisation documents |
| `datasafe_device_guides.csv` | 26 | 33 | Dell, HP, Lenovo, Samsung SSD, POCO, TECNO, Infinix |
| `component_prices.csv` | 70 | 92 | Apple India part and service prices, Samsung third-party battery listings |
| `component_compatibility.csv` | 5 | 7 | Part-code conflict, Apple part-versus-service economics |
| `component_testing_methods.csv` | 6 | 8 | NIST level mapping by media and method, Secure Erase preconditions |
| `repair_tutorials.csv` | 11 | 12 | Apple Self Service Repair official manuals route for India |
| `research_gaps.csv` | 16 | 20 | Six gaps updated as resolved or partly resolved, four new gaps |

The headline: three of the four blocking gaps from Phase 1 are now materially reduced, and one of them turned out to have a more interesting answer than expected.

---

## 2. Apple India parts pricing exists, and it changes the ReParts assumption

Phase 1 concluded that Apple India pricing was unobtainable because Apple's pages are client-rendered. That was true of the service price tables, but it missed a bigger development: Apple launched Self Service Repair and a Genuine Parts Distributor programme in India on 17 December 2026, with parts sold through Servify. Apple's own India support page confirms Servify as the distributor for genuine parts and tools ([Apple, Self Service Repair India](https://support.apple.com/en-in/self-service-repair)).

Reported prices from the store, all including GST, converge across independent checks: an iPhone 15 battery at ₹11,000 and an iPhone 15 display at ₹28,000 ([Gizbot](https://www.gizbot.com/mobile/news/apple-self-service-repair-india-iphone-battery-display-price-servify-130449.html)), with the same figures reproduced against Apple's fitted repair prices ([Geekman](https://www.geekman.in/apple-self-service-repair-india-price/), [Smartprix](https://us.smartprix.com/bytes/apple-self-service-repair-in-india-is-here-and-makes-little-sense/)).

The comparison matters more than the numbers:

| Repair | Genuine part, incl. GST | Apple fitted service, excl. tax |
|---|---|---|
| iPhone 15 battery | ₹11,000 | ₹10,900 |
| iPhone 15 display | ₹28,000 | ₹27,900 |
| iPhone 16 battery | ₹11,000 | ₹10,900 |
| iPhone 17 display | ₹37,000 | ₹36,900 |

The part costs the same as, or slightly more than, Apple's own fitted repair. Independent reporting puts the required Apple tool kit at over ₹1,37,000 before items the manual requires but the store does not list ([Geekman](https://www.geekman.in/apple-self-service-repair-india-price/)).

Two consequences for ReLoop. First, genuine Apple parts are not a viable margin line for a refurbisher buying at retail; the value sits in labour and in sourcing, not in parts arbitrage. Second, the fitted service price is now a defensible reference point for repair-versus-replace decisions in INR, which Phase 1 could not offer.

A conflict was found and kept rather than smoothed over: one outlet reports ₹42,900 for an iPhone 15 screen service ([CashKr](https://www.cashkr.com/articles/iphone-repair-cost-in-india)) against ₹27,900 from four other sources. Both are stored, the conflicting record is labelled as such, and 27,900 is the supported figure.

---

## 3. The most useful technical table found: sanitisation level depends on media and method

Phase 1 established that a factory reset is not a sanitisation claim. Phase 2 found the vendor documentation that makes that operational.

Lenovo publishes an explicit mapping of each wipe method to a NIST SP 800-88 Rev. 1 sanitisation level ([Lenovo ThinkShield Secure Wipe](https://docs.lenovocdrt.com/ref/bios/settings/thinkpad/thinkshieldsecurewipe/)): TCG Opal Revert to Factory Default counts as Purge, NVMe cryptographic key erase counts as Purge, NVMe user-space erase counts as Purge, but ATA Secure Erase on an ATA SSD counts only as Clear, with ATA enhanced erase reaching Purge only on an HDD.

That single table resolves the ambiguity that would otherwise force ReLoop to hedge every storage claim. It also confirms the Phase 1 position on flash: degaussing is irrelevant to SSDs, and the meaningful distinction is which command ran on which media.

Lenovo documents a second step most guides omit — a firmware factory reset that clears UEFI, embedded controller, management engine and TPM data, which Lenovo states performs Clear-level sanitisation per NIST SP 800-88 ([Lenovo FS10189](https://support.lenovo.com/us/en/documentation/fs10189/wipe_user_data_before_disposal_or_reuse)). Wiping the drive alone leaves firmware-resident data behind.

For the other OEMs: Dell Data Wipe is built into BIOS with no download required ([Dell](https://www.dell.com/support/kbdoc/en-gt/000146892/dell-data-wipe)), and HP Secure Erase sits under BIOS Security then Hard Drive Utilities ([HP](http://support.hp.com/us-en/document/ish_7095884-7095936-16)). Both are now recorded as manufacturer-level guides rather than being inferred from Windows reset behaviour, which was the Phase 1 limitation.

For Samsung SSDs, Magician Secure Erase is documented along with the reasons it commonly fails: unsupported when an NVMe device is the primary disk, SATA-only for the bootable solution, and blocked where the BIOS issues SECURITY FREEZE LOCK ([Samsung Semiconductor](https://org-ap-publish.semiconductor.samsung.com/consumer-storage/support/faqs/04/)). The preconditions are recorded as a testing method so that a failed erase is diagnosed rather than assumed.

---

## 4. Provider certification: two corroborated, Delhi NCR still self-declared

Maharashtra's pollution control board publishes its authorised recycler and dismantler list, and it corroborates two providers directly. Evergreen Recyclekaro India Pvt. Ltd. appears at Village Pali, Tal. Wada, Palghar with 7,500 MTA capacity, and Eco-Recycling Ltd. appears at Vasai, Palghar with 7,200 MTA ([MPCB authorised list](https://www.mpcb.gov.in/sites/default/files/electronic-waste/authorized/auth_recycler_dismantler_22092022.pdf)). Both records were upgraded to verified across multiple sources.

Delhi NCR providers did not get the same treatment. EWRI's R2v3 claim remains self-declared, and a state-wise CPCB recycler list contains several similarly named entities, including an E-Waste Recyclers India in other states, which means the exact legal entity behind the Okhla facility must be matched before any registration is attributed to it ([CPCB recycler list](http://www.ssapunjab.org/ewaste_docs/List_of_Recycler_Registered_with_CPCB_with_Contact_Nos.pdf)). That caution is now written into the provider record.

The correct verification routes are identified: SERI's R2 facility directory, which collects certificates from authorised certification bodies ([SERI](https://sustainableelectronics.org/find-an-r2-certified-facility/)), and the CPCB EPR portal where recyclers must be registered ([CPCB](https://eprewaste.cpcb.gov.in/)). Neither was queried for a specific NCR provider yet, so `GAP019` records it as the next verification action rather than a completed one.

---

## 5. Component compatibility: a live part-code conflict

A genuine caution surfaced in the Samsung parts market. Two Indian sellers list different battery part codes for the same Galaxy S24: EB-BS921ABY at ₹1,499 ([Touch LCD Baba](https://www.touchlcdbaba.com/samsung/samsung-s24-battery-replacement-eb-bs921aby.html)) and EB-BS922ABY at ₹1,456 ([Amazon.in listing](https://www.amazon.in/Original-EB-BS922ABY-Battery-Samsung-Warranty/dp/B0DHLFP4)). No Samsung documentation was found to adjudicate between them.

Rather than picking one, the conflict is stored as a compatibility record with an explicit instruction not to order either code on the assumption it fits. This is precisely the failure mode the brief warned about: components that look interchangeable, sold for the same model, with no authoritative confirmation.

---

## 6. Brand coverage and its limits

POCO, TECNO and Infinix were added, with deliberately uneven confidence. POCO has the strongest evidence, including an official FAQ documenting factory recovery mode via volume up and power ([POCO F5 FAQ](https://www.mi.com/global/support/faq/details/KA-13661/)). TECNO's record rests on guidance from Carlcare, its authorised service provider, rather than TECNO's own site ([Carlcare India](https://www.carlcare.in/in/tips-detail/factory-reset-techno-smartphone/)). Infinix is the weakest in the entire dataset: its India FAQ advises restoring factory settings across many symptom answers but never publishes a step-by-step reset path, so the record is marked low confidence with an explicit instruction not to publish it as a step guide ([Infinix India FAQ](https://infinixmobiles.in/pages/faq)).

iQOO, Honor, Lava and Micromax remain unresearched. iQOO is worth flagging specifically: it shares Funtouch and OriginOS with vivo, but no official iQOO reset documentation was verified, and inferring steps from vivo would be exactly the generic-guidance error the brief prohibits.

---

## 7. Revised position on the Phase 1 gaps

Resolved or materially reduced: Indian component pricing for Apple (`PARTIALLY_VERIFIED`), Apple India service pricing (`PARTIALLY_VERIFIED`, with one documented conflict), laptop OEM sanitisation for Dell, HP and Lenovo (`PARTIALLY_VERIFIED`), consumer SSD sanitisation for Samsung (`PARTIALLY_VERIFIED`), and provider certification for two of five providers (`VERIFIED_MULTIPLE_SOURCES`).

Still open and blocking: certification verification for the Delhi NCR providers, Android brand part purchase prices, parts pairing policy beyond Apple displays, and the P5 to P7 categories.

New gaps recorded: the Apple tool-cost barrier (`GAP017`), the iPhone 15 price conflict (`GAP018`), the unqueried SERI and CPCB registries (`GAP019`), and ASUS, Acer and older Intel Mac coverage (`GAP020`).

---

## 8. Recommended next steps

1. Query SERI's R2 directory and the CPCB EPR portal for each Delhi NCR provider's exact legal entity. This is the highest-value outstanding verification, because it converts three self-declared certifications into checkable facts.
2. Open Apple India's repair pages in a browser session to settle the iPhone 15 screen figure and capture per-model values directly rather than through aggregators.
3. Source Android part prices from distributors rather than single retail listings, and resolve the Galaxy S24 battery part code against Samsung service documentation.
4. Extend laptop coverage to ASUS and Acer, and add Apple's older Intel Mac recovery erase path.
5. Only then start the P5 and P6 categories, so that the pattern of evidence quality is established before the volume increases.

---

### New sources in this phase

The 30 sources added are listed in `sources_registry.csv` as S067 to S096. The principal ones are linked inline above: [Apple Self Service Repair India](https://support.apple.com/en-in/self-service-repair), [Gizbot](https://www.gizbot.com/mobile/news/apple-self-service-repair-india-iphone-battery-display-price-servify-130449.html), [Geekman](https://www.geekman.in/apple-self-service-repair-india-price/), [Smartprix](https://us.smartprix.com/bytes/apple-self-service-repair-in-india-is-here-and-makes-little-sense/), [Lenovo ThinkShield Secure Wipe](https://docs.lenovocdrt.com/ref/bios/settings/thinkpad/thinkshieldsecurewipe/), [Lenovo FS10189](https://support.lenovo.com/us/en/documentation/fs10189/wipe_user_data_before_disposal_or_reuse), [Dell Data Wipe](https://www.dell.com/support/kbdoc/en-gt/000146892/dell-data-wipe), [HP Secure Erase](http://support.hp.com/us-en/document/ish_7095884-7095936-16), [Samsung SSD Utilities FAQ](https://org-ap-publish.semiconductor.samsung.com/consumer-storage/support/faqs/04/), [MPCB authorised recycler list](https://www.mpcb.gov.in/sites/default/files/electronic-waste/authorized/auth_recycler_dismantler_22092022.pdf), [SERI R2 directory](https://sustainableelectronics.org/find-an-r2-certified-facility/), [CPCB EPR portal](https://eprewaste.cpcb.gov.in/).
