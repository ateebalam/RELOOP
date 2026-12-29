# ReLoop 2.3 — Deep Research Final Report
## Consolidated findings across all four phases, with integration recommendations

**Research date:** 27 December 2026 · **Currency:** INR · **Geography:** India, Delhi NCR prioritised · **Languages:** English and Hindi sources
**Status:** Research programme complete. All 14 datasets delivered with JSON mirrors. This report supersedes the three phase reports as the summary document; the phase reports remain as the working record of how each conclusion was reached.

---

## 1. What was delivered

Fourteen datasets, each with a CSV and a JSON mirror, plus this report and the three phase reports. Every record carries a source URL, source type, date researched, verification status, confidence and research notes.

| Dataset | Records | What it answers |
|---|---|---|
| `sources_registry.csv` | 120 | Every source used, with type and verification status |
| `datasafe_device_guides.csv` | 44 | Manufacturer-documented reset and erase procedures by platform |
| `datasafe_condition_matrix.csv` | 14 | What condition grade implies for data-bearing components |
| `datasafe_video_tutorials.csv` | 7 | Video links checked against the task described |
| `datasafe_providers.csv` | 8 | Data destruction and ITAD providers with certification evidence |
| `provider_research.csv` | 6 | Provider capability detail behind the summary records |
| `device_master.csv` | 5 | Representative device models |
| `device_variants.csv` | 6 | Market variants and their differences |
| `device_components.csv` | 8 | Component identification |
| `component_compatibility.csv` | 7 | Pairing, calibration and firmware restrictions |
| `component_prices.csv` | 92 | Indian market price evidence |
| `component_testing_methods.csv` | 8 | How to test a component before trusting it |
| `repair_tutorials.csv` | 12 | Repair procedures with difficulty and risk |
| `research_gaps.csv` | 26 | What could not be established, and why |

Verification is deliberately not uniform, because the evidence is not. Across 44 device guides, 37 are verified against manufacturer documentation and 7 are not: 4 partially verified, 2 explicit negative results, 1 outdated. Across 92 price records, 70 are verified against an official source and 13 against multiple sources, while 8 rest on third-party listings only and 1 is partially verified. That distribution is the honest shape of the evidence, and it is more useful to ReLoop than a dataset where everything claims equal confidence.

---

## 2. Coverage against the priority order

**P1, DataSafe smartphones — covered.** Guides exist for Apple, Samsung, Google, Xiaomi, OnePlus, HONOR, iQOO, Lava and Micromax, with negative results recorded where a vendor publishes nothing usable. The Apple, Samsung and Google records are verified official; the HONOR record is verified official; iQOO, Lava and Micromax are recorded as gaps rather than filled by analogy.

**P2, ReParts for Samsung, Apple, Google, Xiaomi and OnePlus — covered with a pricing caveat.** Component prices are documented from official parts stores and service price lists where those exist. The recurring problem is that part prices and fitted service prices are different numbers and are labelled distinctly in `price_type` for that reason. Apple's Self Service Repair launch in India on 17 December 2026 through Servify is the single most consequential finding for this workstream, because it is the first time official Indian part pricing has been available for Apple at all, and the dataset separates the part price from the fitted price rather than conflating them, for example ₹11,000 for an iPhone 15 battery part against ₹10,900 fitted excluding GST ([Apple India Self Service Repair](https://support.apple.com/en-in/self-service-repair)).

**P3 and P4, laptops and storage — covered.** Windows sanitisation is documented for Dell, HP, Lenovo, ASUS and Acer from vendor sources, plus storage-specific tooling for Samsung and others. This workstream produced the most technically valuable finding in the programme, covered in section 3.

**P5, tablets, smartwatches and earbuds — covered in this phase.** iPad, Apple Watch, Galaxy Tab, Galaxy Watch and Galaxy Buds are now documented, taking the guide count from 39 to 44. Two of these records correct a natural but wrong assumption, covered in section 4.

**P6, remaining categories — partially covered.** The dataset records what was found and explicitly records what was not. It does not claim comprehensive coverage of all 34 device categories in the original brief, and `research_gaps.csv` states which categories remain thin.

**P7, Indian buyers, repairers, refurbishers and data destruction providers — covered.** Eight providers with graded certification evidence, from a certificate PDF with an identifiable issuer down to regulator-list presence with caveats.

---

## 3. The finding that matters most for DataSafe

Across four phases, the clearest technical conclusion is that a factory reset and a data sanitisation are different operations, and that most consumer documentation describes only the first. The clearest illustration came from Apple, which states plainly that deleting data does not erase it from storage ([Apple iPad erase guide](https://support.apple.com/en-gb/guide/ipad/ipad8f91b5e3/ipados)). That sentence is the whole reason DataSafe needs to exist as a distinct workstream rather than a page of reset instructions.

The vendor sanitisation documentation that does exist is specific in ways that are easy to miss. Lenovo's mapping is the most rigorous found: Opal Revert and NVMe crypto erase qualify as Purge, ATA Secure Erase counts as Clear, and ATA Enhanced Secure Erase on a hard disk qualifies as Purge ([Lenovo sanitisation documentation](https://docs.lenovocdrt.com/ref/bios/settings/thinkpad/thinkshieldsecurewipe/)). ASUS documents Clear and Purge against NIST 800-88 but restricts the feature to specific recent Intel and AMD platforms, which means the same menu path does not exist on older hardware. Acer's Disk Sanitizer requires a supervisor password and claims no NIST level at all, so the dataset asserts none on its behalf. Samsung Magician imposes preconditions before it will sanitise.

The practical consequence for ReLoop: sanitisation guidance must be gated on the specific model and platform, not on the brand alone. A guide that says "use the vendor's Secure Erase tool" is safe; a guide that says "ASUS laptops support Purge" is not, because on most ASUS laptops sold in India it would be false.

The same discipline applies to degaussing, which the brief correctly flagged. The dataset does not present degaussing as a remedy for flash storage, because it is not one, and it keeps consumer factory reset distinct from enterprise sanitisation throughout rather than blurring the two.

---

## 4. Two corrections to intuitive assumptions

**Apple Watch has two similar operations with different resale consequences.** Unpairing erases the watch and removes Activation Lock; erasing from the watch leaves it paired with Activation Lock still in place ([Apple](https://support.apple.com/en-us/108372)). A refurbisher who erases but does not unpair has a clean-looking watch that the next owner cannot activate. This is now recorded as its own guide with the distinction stated in the account removal field, because a single "reset Apple Watch" instruction would have been actively misleading.

**Galaxy Buds have no hardware reset button**, and the reset path moved between software versions — One UI 8.0 and later puts it in phone Settings, earlier versions in the Wearable app ([Samsung](https://www.samsung.com/uk/support/mobile-devices/how-to-reset-your-galaxy-buds/)). The record also flags that this is a settings reset with no sanitisation standard behind it, so ReLoop should not treat an earbud reset as data destruction.

---

## 5. Provider intelligence, and what the evidence actually supports

The provider picture improved materially across phases and is now the strongest-evidenced part of the P7 workstream. Five providers are corroborated by government regulator lists, which is a materially different evidentiary basis from a company describing its own certifications.

Three findings deserve emphasis because they change how the data should be read.

**A Phase 1 error was corrected.** TES-AMM was recorded as not found. The Delhi Pollution Control Committee list records the Sonepat facility at 12,000 MTA installed capacity ([DPCC list](https://dpcc.delhigovt.nic.in/uploads/pdf/List-of-recyclers-in-NCR-of-Delhipdf-e3815b8d7525ec2a00f3fb0dec296927.pdf)). The original result reflected the search path, not an absence of authorisation, and the correction is stated inside the record itself rather than quietly overwritten.

**Only one provider meets the certificate standard.** Taj Computer Solutions publishes an R2v3 certificate naming certificate number 253168, issued by Amtivo, with a defined scope covering logical and physical data sanitisation, valid to 11 January 2028 ([certificate](https://mail.tajcomputersolutions.com/images/AmtivoCertificateTAJComputerSolutionsR2.pdf)). It is the only provider in the dataset where a certificate number, issuing body, scope and expiry can all be checked. The certificate directs verification to r2directory.org, which gives ReLoop a repeatable check rather than a judgment call — and that check remains outstanding for the other providers, as recorded in the gaps.

**Hulladek requires care.** Its corporate identity and registration details are now documented from a tribunal filing, which is a real improvement on company-only claims, but three caveats travel with the record. The Producer Responsibility Organisation registration ran five years from November 2018, so it expired in November 2023, and the same filing states that registration category was abolished when the E-Waste (Management) Rules 2022 took effect. The only state authorisation located is a West Bengal collection centre entry valid to 31 July 2020, also expired. And the filing records that a state board blacklisted the company in November 2026 over a disputed certificate, a decision the company is contesting. That last point is a documented dispute on the record, not a finding against the company, and the dataset presents it as a dispute requiring ReLoop's own due diligence rather than as a conclusion.

Cerebra is now corroborated by two regulator sources, at 39,000 and 40,000 MTA for the Kolar facility, but exchange filings describe a 96,000 tonne per year facility. Authorised capacity and claimed capacity are different figures and both are recorded; neither was adjusted to match the other.

---

## 6. Price evidence and its limits

Ninety-two price records with Indian sourcing, which is enough to establish a range and not enough to treat any single figure as a quotation. Three disciplines held throughout.

Service prices and part prices are labelled separately. Where a manufacturer publishes both, both are recorded, because they differ and the difference is the labour and warranty margin.

Conflicts are kept as conflicts. An iPhone 15 screen priced at ₹28,000 by Apple against ₹42,900 from a third-party buyer is recorded as a conflict rather than averaged or resolved. The same applies to the Galaxy S24 battery, where two part codes with different prices both appear in official channels.

Foreign prices were never converted into Indian quotations. Where no Indian price was found, the record says so. That is why some records are partially verified: the absence of an Indian price is itself the finding.

---

## 7. What could not be verified

Twenty-six research gaps, recorded rather than papered over. The ones that should shape ReLoop's roadmap:

No manufacturer documentation was found describing data sanitisation for the internal storage of smartwatches or earbuds. Vendor guides describe resets that restore defaults and clear pairings, without citing a sanitisation standard, so ReLoop must not treat a wearable reset as data destruction.

The claim that Producer Responsibility Organisation registration was abolished under the 2022 Rules rests on a single tribunal filing; the Rules text was not consulted directly, so it is flagged rather than asserted. This matters because several providers use that wording.

Several vendors publish no usable data-erasure documentation for Indian market devices, notably iQOO, Lava and Micromax. For Micromax the only documentation found is a legacy manual for a device no longer sold, recorded as outdated rather than presented as current guidance.

No R2 certificate has been confirmed against the SERI directory for any provider except where the certificate itself was obtained.

Coverage of P6 categories is incomplete, and the dataset says which ones are thin rather than implying uniform coverage.

---

## 8. Recommendations for integrating the datasets into ReLoop

**Join on identifiers, not names.** Every dataset carries a stable ID prefix and every record points to a source row. Provider names, model names and component names all vary in spelling across sources, and the identifiers are the only reliable join. The `source_id` column on every record is the audit trail; keep it intact through any import.

**Gate the interface on verification status.** A record marked verified official and a record marked third party only should not render the same way. The most valuable thing ReLoop can do with this research is show the user what is known and how well, rather than flattening everything into confident prose. A partial badge on the 4 partially verified guides and the 8 third-party price records costs little and prevents the platform from overstating its own evidence.

**Treat negative results as data, not as gaps to fill.** The records that say no official documentation exists are the ones that stop ReLoop from generating plausible-sounding instructions for a phone nobody documented. If a user asks about Lava or Micromax erasure, the correct product behaviour is to say the vendor publishes nothing usable and offer a verified alternative, not to generalise from Samsung.

**Enforce the sanitisation distinction in the data model.** Factory reset, secure erase and certified sanitisation should be separate actions with separate evidence requirements, because they are genuinely different levels of assurance. The Lenovo mapping and the Apple statement about deleting versus erasing are the anchors for that distinction.

**Never auto-fill a price.** Price records carry a date and a source for a reason. Indian component prices move, and a figure presented without its date invites a user to treat it as current. Surfacing the date alongside the price is the minimum; recomputing or interpolating between records is not safe with this dataset.

**Keep the disputes visible.** The Hulladek record and the capacity discrepancy for Cerebra are more useful to ReLoop's users in their current form than they would be resolved by guesswork. A platform that tells a refurbisher "this provider's state authorisation appears to have expired, verify before contracting" is doing its job better than one that presents a clean list.

---

## 9. Closing assessment

The datasets are strongest where official documentation exists: manufacturer reset and erase procedures, Windows sanitisation tooling, Apple's newly available Indian parts pricing, and government regulator records for provider authorisation. They are weakest where the market is least documented and most informal, which is precisely where a refurbishment platform most needs to avoid inventing answers.

The most useful thing this research establishes is not a set of prices or procedures but a discipline: what is known, how well it is known, and what remains unknown. That distinction is what makes the data safe to build on.

---

## Sources

All 120 sources are recorded with full URLs, publishers, types and verification status in `sources_registry.csv`. Primary sources referenced directly in this report:

- [National Green Tribunal filing, Hulladek Recycling Private Limited](https://www.greentribunal.gov.in/sites/default/files/news_updates/1798001664.pdf)
- [West Bengal Pollution Control Board, e-waste collection centres](https://www.wbpcb.gov.in/writereaddata/files/e-waste%20collection%20centres.pdf)
- [CPCB consolidated list of e-waste dismantlers and recyclers](https://cpcb.nic.in/uploads/Projects/E-Waste/List_of_E-waste_Recycler.pdf)
- [CPCB recycler registration granted list](https://ssapunjab.org/ewaste_docs/Recycler%20registered%20with%20CPCB.pdf)
- [Delhi Pollution Control Committee, list of recyclers in NCR of Delhi](https://dpcc.delhigovt.nic.in/uploads/pdf/List-of-recyclers-in-NCR-of-Delhipdf-e3815b8d7525ec2a00f3fb0dec296927.pdf)
- [Taj Computer Solutions R2v3 certificate, Amtivo](https://mail.tajcomputersolutions.com/images/AmtivoCertificateTAJComputerSolutionsR2.pdf)
- [Apple, erase iPad](https://support.apple.com/en-gb/guide/ipad/ipad8f91b5e3/ipados)
- [Apple, unpair and erase Apple Watch](https://support.apple.com/en-us/108372)
- [Apple, what to do before you sell or trade in your iPhone or iPad](https://support.apple.com/en-gb/109511)
- [Apple India, Self Service Repair](https://support.apple.com/en-in/self-service-repair)
- [Samsung, perform a reset on your smart watch](https://www.samsung.com/us/support/answer/ANS10003368/)
- [Samsung, how to reset your Galaxy Buds](https://www.samsung.com/uk/support/mobile-devices/how-to-reset-your-galaxy-buds/)
- [Samsung, perform a factory reset on your Galaxy phone or tablet](https://www.samsung.com/us/support/answer/ANS10002030/)
- [Lenovo, data sanitisation documentation](https://docs.lenovocdrt.com/ref/bios/settings/thinkpad/thinkshieldsecurewipe/)
- [Cerebra Integrated Technologies, investor meeting outcome presentation, NSE](https://archives.nseindia.com/corporate/CEREBRAINT_27082021155247_Outcome_Investor_Meeting_sw.pdf)
