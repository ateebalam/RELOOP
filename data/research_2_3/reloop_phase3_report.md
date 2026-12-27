# ReLoop 2.3 — Deep Research Phase 3
## Regulator verification, complete laptop sanitisation coverage, and the limits of brand documentation

**Research date:** 27 December 2026 · **Currency:** INR · **Geography:** India, Delhi NCR prioritised
**Status:** Phase 3 complete. Records merged into the same 14 datasets. This phase resolves the highest-priority open gap from Phase 2 — provider certification — and closes the laptop vendor set.

---

## 1. What changed

| Dataset | Phase 2 | Phase 3 | Addition |
|---|---|---|---|
| `sources_registry.csv` | 96 | 110 | Regulator lists, a certificate PDF, ASUS, Acer and HONOR documentation |
| `datasafe_device_guides.csv` | 33 | 39 | ASUS, Acer, HONOR verified; iQOO, Lava, Micromax as explicit negative results |
| `datasafe_providers.csv` | 7 | 8 | Four providers upgraded, one Phase 1 error corrected, one new fully-certificated provider |
| `research_gaps.csv` | 20 | 23 | Three gaps updated, three added |

---

## 2. Provider certification is now corroborated, and one Phase 1 finding was wrong

The Delhi Pollution Control Committee publishes the list of authorised dismantlers and recyclers for the Delhi-NCR region with installed capacity. It is the single most useful document found across all three phases for provider verification ([DPCC Delhi-NCR recycler list](https://dpcc.delhigovt.nic.in/uploads/pdf/List-of-recyclers-in-NCR-of-Delhipdf-e3815b8d7525ec2a00f3fb0dec296927.pdf)).

Four provider records changed as a result:

**Namo e-Waste Management** is recorded at 14/1 Mathura Road, Faridabad with 5,796 MTA capacity. This corroborates the authorisation and pins the facility to Faridabad rather than Delhi city. Upgraded to verified across multiple sources.

**EWRI** appears twice: at Shed No. 15, Rozka Meo Industrial Area, Nuh, Mewat at 667 MTA, and at E-50, UPSIDC Industrial Area, Kosi Kotwan, Mathura at 6,000 MTA. Those are precisely the two sites EWRI names as its R2 certified sites on its own site ([EWRI](https://www.ewri.in/about-us/)), so company and regulator agree. The important nuance: EWRI does not appear in Delhi's own list of six authorised recyclers, which means the Okhla address should be described as a registered office, not an authorised processing facility.

**TES-AMM is the correction.** Phase 1 recorded this provider as `NOT_FOUND`. The DPCC list records Tes Amm (India) Pvt. Ltd. at Village Wazidpur Saboli, Sonepat, with 12,000 MTA installed capacity. The Phase 1 result reflected the search path, not an absence of authorisation. It is now `PARTIALLY_VERIFIED` with the regulator record attached, and the correction is stated openly in the record itself.

**Taj Computer Solutions** is new and is now the best-documented provider in the dataset. It publishes an R2v3 certificate PDF naming certificate number 253168, issued by Amtivo (USA) Inc., with a scope covering Downstream Vendor Management, Logical and Physical Data Sanitization, and Test and Repair — valid to 11 January 2028 ([certificate](https://mail.tajcomputersolutions.com/images/AmtivoCertificateTAJComputerSolutionsR2.pdf)). The company also distinguishes its two adjacent New Delhi facilities, only one of which is R2v3 certified ([Taj](https://tajcomputersolutions.com/accreditation)), and appears in CPCB's consolidated recycler list.

What that certificate demonstrates is the standard the other providers have not yet met: a certificate number, an identifiable certification body, a defined scope, and an expiry date. The certificate itself states authenticity can be confirmed at [r2directory.org](https://r2directory.org), which gives ReLoop a repeatable verification step rather than a judgment call.

---

## 3. Laptop sanitisation is now complete across five vendors — with one telling asymmetry

ASUS and Acer were the two remaining gaps. Both are now documented from official sources, and both carry limitations that matter more than the instructions.

ASUS documents a firmware Media Sanitization feature with explicit Clear and Purge method types, selectable per device, and states the function meets NIST 800-88 ([ASUS](https://www.asus.com/support/faq/1055199/)). The limitation is coverage: ASUS states the feature is supported on notebooks with Intel ARL or AMD Gorgon Point platforms or later. An ASUS laptop is therefore not assumed to have a firmware sanitisation option on brand alone.

Acer documents Disk Sanitizer on TravelMate notebooks, with Quick Clean and Full Sanitization options, and a prerequisite most guides omit: a Supervisor password must be set or the feature is unavailable ([Acer](https://community.acer.com/en/kb/articles/7860-how-to-use-disk-sanitizer-on-acer-travelmate-notebooks)). Acer also states not all TravelMate models support it.

The asymmetry is the finding. Lenovo publishes a method-by-method mapping to NIST levels, and ASUS states Clear and Purge directly. Acer states neither, describing only erasure of the magnetic information on the drive. For Acer, no sanitisation level is asserted in the dataset, because the vendor does not claim one. That distinction is what keeps the DataSafe matrix honest: the same nominal action carries different evidential weight depending on the vendor.

---

## 4. Brand reset documentation: one verified, three recorded as absent

HONOR is now verified from its own support documentation, which usefully separates three distinct operations — reset network settings, reset all settings, and restore factory settings — and is explicit that only the last erases accounts, internal storage and security chip contents ([HONOR](https://www.honor.com/global/support/content/en-us15847910/)). That separation is exactly the confusion DataSafe exists to prevent.

iQOO, Lava and Micromax produced no vendor-authored reset guide that could be verified. Each is recorded as a negative result with its reasoning, not filled with plausible steps:

- iQOO's India support portal routes customers to service centres and carries no step-by-step reset guide ([iQOO](https://www.iqoo.com/in/support)). A community thread hosted on an iQOO domain describes erase methods, but it is user-authored, so it is labelled third-party and not treated as instruction.
- Lava yielded only third-party reset sites and archived legacy manuals. The legacy manuals describe a feature-phone menu protected by a default numeric password, which has no bearing on current Android devices.
- Micromax has a genuine vendor-hosted manual, but for a legacy model, and it is labelled `OUTDATED` for that reason.

The iQOO case deserves emphasis. It shares Funtouch and OriginOS with vivo, and third-party guides freely state that the reset path is identical. Inferring iQOO steps from vivo documentation would produce instructions that are probably right and entirely unsourced, which is precisely the failure the brief prohibits. Three brands remain uncovered rather than three brands covered by guesswork.

---

## 5. Revised gap position

Provider certification, the top-priority open gap after Phase 2, moved from `NOT_FOUND` to `PARTIALLY_VERIFIED`: five providers are now corroborated by regulator lists and one has a certificate with an identifiable issuer and expiry. What remains is confirming certificate numbers against SERI's directory, and covering Hulladek and Cerebra, which are still unverified.

Laptop sanitisation is closed for Dell, HP, Lenovo, ASUS and Acer, with older Intel Macs without T2 still unresearched.

Three new gaps are recorded: ASUS's platform cutoff is unknown (`GAP021`), Acer states no NIST level for its method (`GAP022`), and three India-market brands have no verifiable documentation (`GAP023`).

Still open and blocking: Android brand part purchase prices, parts pairing policy beyond Apple displays, P5 to P7 categories, and the independent verification of R2 certificates against the SERI directory.

---

## 6. Recommended next steps

1. Query [r2directory.org](https://r2directory.org) for each claimed R2 certificate number, starting with Taj's 253168, and record validity dates and scope in `datasafe_providers`.
2. Research Hulladek and Cerebra against the CPCB consolidated list and the SERI directory, since both remain unverified.
3. Establish the ASUS platform cutoff so ReLoop can determine, per model, whether firmware sanitisation exists.
4. Seek a technical statement from Acer on the NIST level its Disk Sanitizer achieves, or record permanently that no level is claimed.
5. Move to P5 categories — tablets, smartwatches and earbuds — where vendor documentation is generally stronger than for the budget smartphone brands.

---

### New sources in this phase

Recorded as S097 to S110 in `sources_registry.csv`. Principal sources linked above: [DPCC Delhi-NCR recycler list](https://dpcc.delhigovt.nic.in/uploads/pdf/List-of-recyclers-in-NCR-of-Delhipdf-e3815b8d7525ec2a00f3fb0dec296927.pdf), [Taj R2v3 certificate](https://mail.tajcomputersolutions.com/images/AmtivoCertificateTAJComputerSolutionsR2.pdf), [Taj certifications page](https://tajcomputersolutions.com/accreditation), [EWRI about page](https://www.ewri.in/about-us/), [CPCB recycler list](https://cpcb.nic.in/uploads/Projects/E-Waste/List_of_E-waste_Recycler.pdf), [SERI R2 directory](https://r2directory.org), [ASUS BIOS Media Sanitization](https://www.asus.com/support/faq/1055199/), [ASUS Secure Erase](https://www.asus.com/us/support/faq/1054574/), [Acer Disk Sanitizer](https://community.acer.com/en/kb/articles/7860-how-to-use-disk-sanitizer-on-acer-travelmate-notebooks), [Acer product support](https://www.acer.com/us-en/support/product-support/TM8472/answers), [HONOR reset guide](https://www.honor.com/global/support/content/en-us15847910/), [iQOO India support](https://www.iqoo.com/in/support), [iQOO community thread](https://community.iqoo.com/in/thread/39694), [Micromax legacy manual](http://mtk-p.micromaxinfo.com/product/X1I+/TBG2206_P2_001/Product%20information/X1i+_USER_MANUAL.pdf).
