# ReLoop 2.4 — Phase 3 Research Report

**Specification verification, DataSafe expansion and video validation**

Research date: 27 December 2026 · Currency: INR · Geography: India, Delhi NCR prioritised
Prepared for direct technical integration into ReLoop 2.4

---

## 1. What Phase 3 delivered

Phase 3 closed the specification gap that Phase 2 deferred, extended DataSafe into the two device classes the 2.4 brief singles out, and re-verified every video link rather than trusting the URLs already on file.

| Dataset | Rows | Change in Phase 3 |
|---|---|---|
| `device_master.csv` | 39 | 26 devices given release years and specifications; 24 fully closed |
| `datasafe_device_guides.csv` | 46 | +2 official guides (Kindle e-readers, Nokia Series 30+ feature phones) |
| `datasafe_video_tutorials.csv` | 7 | All 7 re-checked; 1 unconfirmable link replaced |
| `sources_registry.csv` | 260 | +53 sources (S213–S265) |
| `research_gaps.csv` | 43 | +2 gaps (GAP042, GAP043) |

Every dataset was validated after the build: zero malformed rows, zero unregistered source URLs, zero dangling source identifiers, and all verification-status values inside the permitted vocabulary.

---

## 2. The specification pass: what was closed

GAP027 was the promise Phase 2 deferred. Of the 26 devices carrying `NOT_FOUND` release years, 24 now have a dated, sourced specification record. Two remain deliberately open, and the reasons are explained in section 3.

The pass changed several things that would have been wrong if inferred:

- **Moto g34 5G is a 2023 device, not 2024.** GSMArena records release on 29 December 2023, announced 22 December 2023 with India 5G band listings. Its successor the Moto g45 5G is the 2024 model. Grouping the two by name similarity would have dated the g34 incorrectly.
- **The Galaxy Tab S6 Lite here is the 2022 refresh, not the 2020 original.** The device master carries model SM-P613, and GSMArena identifies SM-P613 specifically as the 2022 Wi-Fi variant released 23 May 2022 ([GSMArena](<https://www.gsmarena.com/samsung_galaxy_tab_s6_lite_(2022)-11524.php>)). The 2020 model used different model numbers. The record now states this explicitly so the 2022 year is never applied to the earlier tablet.
- **The iPad years came from Apple directly.** The 9th-generation page states year introduced 2021 ([Apple](https://support.apple.com/en-gb/111898)); for the 8th generation the specification page did not expose a year field in the retrievable portion, so the 2020 year rests on Apple's own press release dated 15 September 2020 ([Apple Newsroom](https://www.apple.com/newsroom/2020/09/apple-introduces-eighth-generation-ipad-with-a-huge-jump-in-performance/)) rather than on an assumption.
- **The MacBook Air year is manufacturer-stated.** Apple's page records year introduced 2020 alongside the 13.3-inch 2560x1600 display ([Apple](https://support.apple.com/en-us/111883)).
- **The OnePlus years needed a second source.** OnePlus India's specification pages confirm hardware but state a manufacturing month, not a launch date. The 2023 and 2024 years therefore come from Wikipedia's release records, and the notes distinguish manufacturing date from release date rather than conflating them.
- **OPPO Reno 10 dated from OPPO's own India announcement.** The press release dated 20 July 2023 states the phone went on sale on 27 July 2023 at ₹32,999 ([OPPO](https://www.oppo.com/in/newsroom/press/oppo-reno10-portrait-photography-telephoto-camera/)), which is stronger evidence for an India-focused dataset than a global launch date.

Where a manufacturer page did not expose a structured specification table, the record says so and either omits the attribute or attributes it to a specification database. Six devices rely wholly or partly on specification-database entries, such as the [Moto G34 record](https://www.gsmarena.com/motorola_moto_g34-12759.php): Nothing Phone (2a), Motorola edge 60 pro, and parts of the razr 60, Moto g45 and edge 70 pro+ records. Those rows are marked `PARTIALLY_VERIFIED` or `VERIFIED_MULTIPLE_SOURCES` accordingly and never `VERIFIED_OFFICIAL`. Specifications that could not be confirmed from any retrieved source were left out rather than filled: the vivo X200 record carries processor and battery but no display size, the Pixel 9 Pro XL carries processor and memory but no display size, because the retrieved Google table showed the smaller Pixel 9 Pro's display figure and copying it across would have been an error.

---

## 3. What was deliberately left open

Two devices still have no release year, and one has no specification record. This is a decision, not an oversight.

**Nokia 105 4G.** HMD publishes both a 2021 variant page and a 2023 variant page for the same model name, with different dimensions ([HMD 2021](https://www.hmd.com/en_int/nokia-105-4g-2021/specs), [HMD](https://www.hmd.com/en_int/nokia-105-4g/specs)). A single release year cannot be assigned without knowing which variant a listing refers to, so the record carries the display specification and leaves the year `NOT_FOUND` with the ambiguity documented.

**JioPhone.** Jio's own page now presents JioBharat at ₹749 alongside JioPhone branding ([Jio](https://www.jio.com/jiophone/)). The page no longer describes one unambiguous model, so neither a year nor a detailed specification is recorded. Attributing the current page's content to the original JioPhone would risk describing the wrong device.

Both are captured in GAP042, which recommends identifying the variant from the device or its retail box before dating either record.

---

## 4. Feature phones and e-readers: two official procedures, both with traps

The 2.4 brief warns that not every feature phone or e-reader shares one procedure, and that warning proved correct on the first two devices examined.

**Kindle e-readers.** Amazon's official page gives a clear path: home screen, Quick Actions or Menu, Settings or All Settings, Device Options or Menu, Factory Reset, then confirm ([Amazon](https://www.amazon.com/gp/help/customer/display.html?nodeId=G4EWAYLEKM2UGFAC)). The important finding is the warning attached to it: Kindles released in 2012 or earlier must not be deregistered or reset at all, because those deprecated devices cannot reconnect to Amazon services afterwards. Following generic reset advice on such a device would permanently break its online functions. That warning is recorded in the guide's limitations and account-removal fields rather than buried in prose.

**Nokia feature phones.** HMD's Nokia 3310 user guide documents Menu > Settings > Rest. factory settings, or typing `*#7370#` from the home screen, and requires the phone's security code ([HMD](https://www.hmd.com/en_gb/support/nokia-3310-user-guide/restore-factory-settings?locale=en-GB)). The security-code requirement is a real barrier for a second-hand buyer and is recorded explicitly. The guide is scoped to the Series 30+ documentation set and makes no claim about other Nokia platforms.

**What could not be documented.** Kobo's official reset article exists and is titled as such, but its body was replaced by a cookie consent layer on retrieval, so no steps could be transcribed ([Kobo](https://help.kobo.com/hc/en-us/articles/360017605114-Reset-your-Kobo-eReader)). No official JioPhone (KaiOS) or itel feature phone reset procedure was located. None of these were reconstructed from third-party tutorials, because the brief forbids presenting generic guidance as device-specific instructions. All three are recorded in GAP043.

---

## 5. Video verification: one link did not survive

Every video in `datasafe_video_tutorials.csv` was re-checked against YouTube's oEmbed metadata, which returns the title and channel of an existing public video. This confirms both that the video exists and that the channel matches the official status claimed for it.

Six of seven checked out, with titles and channels now recorded exactly as the platform reports them. One did not.

**VID002, previously recorded as Apple's "How to erase your iPhone", could not be confirmed.** The oEmbed lookup returned Forbidden, which is consistent with either an access restriction or a removed video. Because the rule is that only checked and working URLs may be included, the entry was replaced with a video whose existence and Apple channel were confirmed ([Apple UK](https://www.youtube.com/watch?v=VJAvPF39pXc)). The original video identifier is preserved in the research notes for audit rather than deleted, so the change is traceable.

Two further points of accuracy were tightened. The Samsung Australia video (VID004) is now labelled with its actual channel and the note that the procedure shown is not India-specific. The two iFixit battery videos remain labelled `THIRD_PARTY` with their real titles, including the exclamation marks the platform reports, and carry the warning that battery work is not recommended for inexperienced users.

---

## 6. Defects found and corrected during validation

Phase 3's validation pass surfaced problems that predate it, and each was fixed at the record rather than papered over.

- **DSG038 carried a misattributed source.** The Lava negative-finding record cited source S106, which resolves to an iQOO support page and does not support a Lava finding at all. The record now points to Lava's own site, registered as its own source, and the research notes state what was wrong and when it was corrected.
- **Two duplicate source registrations.** The Apple URL `en-us/108372` was registered twice as S013 and S113, and the Geekman article as S069 and S174. Both identifiers are cited by existing records, so removing either would break references. Instead both duplicate rows are annotated to tell integrators that the pair is one source.
- **A price row pointed at an unregistered URL.** PRC082 cited a deeper Apple page that was not the registered source for S071. The URL was aligned to the registered source page that actually carries the figure.
- **The Phase 2 report's gap references were wrong.** Several gap numbers in that report did not match the gap records they described. They have been corrected against `research_gaps.csv`, and the corrected report is the version now shared.

These are the kind of errors that make a dataset look clean while being wrong. Recording them here is deliberate.

---

## 7. Verification status of Phase 3 work

`VERIFIED_OFFICIAL` is used only where a manufacturer or standards body page states the fact directly. `VERIFIED_MULTIPLE_SOURCES` requires two independent sources agreeing, which is why records combining a manufacturer specification page with a release-date source carry that label. `PARTIALLY_VERIFIED` marks a single-source observation, which is the correct label for the six records resting on a specification database. `PENDING_VERIFICATION` marks a record that is stored but unevidenced, as with the JioPhone entry.

Two confidence downgrades are worth noting explicitly rather than hidden in a column. The ThinkPad T480 release year rests on a third-party archive that itself warns its date is not a worldwide first-launch date, so that record is `PARTIALLY_VERIFIED` with medium confidence rather than high. The Motorola edge 60 pro record rests entirely on a specification database because the Motorola India page that surfaced in search was for the edge 60, not the pro variant, and using it would have described the wrong device.

---

## 8. Integration recommendations

1. Treat `release_year = NOT_FOUND` as genuinely unknown, not as missing data to be filled from a similar model. Two devices sit there because the variant cannot be determined, and guessing would corrupt age-based valuation.
2. Read the research notes before using a specification for filtering. Several records state which attributes were deliberately omitted and why, and that context is lost if only the specification string is imported.
3. Route Kobo, JioPhone and itel users to manufacturer support rather than showing a reset procedure. No verified procedure exists for those devices in this dataset.
4. Surface the Kindle pre-2013 warning before any reset prompt. It is the clearest case in the dataset where the correct-looking action damages the device.
5. Never treat a video as present because a URL exists. The one dead link in this phase looked like a normal Apple URL and had been sitting in the dataset labelled as official.
6. Where a repair procedure requires a security code, as on Nokia feature phones, show that requirement before the user starts rather than discovering it mid-procedure.

---

## 9. What remains

The specification pass is materially complete for the current device master, with two documented exceptions. Remaining work that would still improve ReLoop 2.4: confirming the two open feature-phone records once a variant is known, retrieving the Kobo procedure through an interactive browser session, and extending the specification pass to any devices added in future phases.

---

## 10. Sources

All sources are registered in `sources_registry.csv` with identifiers S001–S265. The principal sources for this phase:

- Device specifications: [OnePlus 12](https://www.oneplus.in/12/specs), [OnePlus 13](https://www.oneplus.in/13/specs), [Redmi Note 13 5G](https://www.mi.com/global/product/redmi-note-13-5g/specs/), [realme GT 7 Pro](https://www.realme.com/global/realme-gt-7-pro/specs), [vivo X200](https://www.vivo.com/en/products/param/x200), [Pixel 9 Pro specs](https://store.google.com/gb/product/pixel_9_pro_specs), [OPPO Reno10](https://www.oppo.com/en/smartphones/series-reno/reno10/specs/), [iPad 9th generation](https://support.apple.com/en-gb/111898), [iPad 8th generation](https://support.apple.com/en-gb/118451), [MacBook Air M1](https://support.apple.com/en-us/111883), [Galaxy Tab S6 Lite SM-P613](https://www.samsung.com/in/tablets/galaxy-tab-s/galaxy-tab-s6-lite-blue-128gb-sm-p613nzbeinu/), [Dell Latitude 5420](https://www.dell.com/en-us/shop/dell-laptops-and-notebooks/new-latitude-5420-laptop/spd/latitude-5420-laptop), [ThinkPad T480 PSREF](https://psref.lenovo.com/Detail/ThinkPad_T480?M=20L50062EE), [HP EliteBook 840 G8](https://support.hp.com/gb-en/document/c06978058)
- Motorola support specifications: [moto g34 5G](https://en-us.support.motorola.com/app/answers/detail/a_id/178078/p/11148), [moto g45 5G](https://en-in.support.motorola.com/app/answers/detail/a_id/187379/~/specifications---moto-g45-5g), [moto g85 5G](https://en-in.support.motorola.com/app/answers/detail/a_id/187380/~/specifications---moto-g85-5g), [razr 60](https://en-in.support.motorola.com/app/answers/detail/a_id/187126), [edge 70 pro plus](https://www.motorola.in/smartphones-motorola-edge-70-pro-plus/p)
- Release dates: [OnePlus 12](https://en.wikipedia.org/wiki/OnePlus_12), [OnePlus 13](https://en.wikipedia.org/wiki/OnePlus_13), [Xiaomi global launch](https://www.mi.com/global/discover/article?id=3140), [realme GT 7 Pro](https://www.gsmarena.com/realme_gt_7_pro-13470.php), [vivo X200](https://www.gsmarena.com/vivo_x200-13433.php), [Nothing Phone (2a)](<https://www.gsmarena.com/nothing_phone_(2a)-12760.php>), [Pixel 9 Pro XL](https://www.gsmarena.com/google_pixel_9_pro_xl-13217.php), [Galaxy Tab S6 Lite 2022](<https://www.gsmarena.com/samsung_galaxy_tab_s6_lite_(2022)-11524.php>), [Motorola Edge 70 Pro+](<https://www.gsmarena.com/motorola_edge_70_pro+_5g-14702.php>), [Motorola Edge 60 Pro](https://www.gsmarena.com/motorola_edge_60_pro-13815.php), [Motorola Razr 60](https://www.gsmarena.com/motorola_razr_60-13749.php), [Moto G85](https://www.gsmarena.com/motorola_moto_g85-13144.php), [Moto G45](https://www.gsmarena.com/motorola_moto_g45-13267.php), [Moto G34](https://www.gsmarena.com/motorola_moto_g34-12759.php), [OPPO Reno10 India](https://www.oppo.com/in/newsroom/press/oppo-reno10-portrait-photography-telephoto-camera/), [Apple iPad 8th generation announcement](https://www.apple.com/newsroom/2020/09/apple-introduces-eighth-generation-ipad-with-a-huge-jump-in-performance/), [HP CES 2021](https://www.hp.com/us-en/newsroom/press-releases/2020/hp-ces-2021-powering-experiences.html), [Dell Latitude announcement](https://www.xda-developers.com/dell-launches-new-latitude-precision-laptops-optiplex-desktops/), [ThinkPad T480 archive](https://thinkpadarchive.com/en/models/t480.html), [Kindle release history](https://www.techrepublic.com/article/news-kindle-10th-generation-security-updates-2026/)
- DataSafe procedures: [Amazon Kindle factory reset](https://www.amazon.com/gp/help/customer/display.html?nodeId=G4EWAYLEKM2UGFAC), [Nokia 3310 restore factory settings](https://www.hmd.com/en_gb/support/nokia-3310-user-guide/restore-factory-settings?locale=en-GB), [Kobo reset article](https://help.kobo.com/hc/en-us/articles/360017605114-Reset-your-Kobo-eReader), [Nokia 105 4G specifications](https://www.hmd.com/en_int/nokia-105-4g/specs), [Nokia 105 4G 2021 variant](https://www.hmd.com/en_int/nokia-105-4g-2021/specs), [JioPhone](https://www.jio.com/jiophone/)
- Videos: [Apple UK erase your iPhone](https://www.youtube.com/watch?v=VJAvPF39pXc), [Samsung Care factory reset](https://www.youtube.com/watch?v=_suNvXPzRBM), [Samsung India S23 Ultra reset](https://www.youtube.com/watch?v=2ThPyj6vRtw), [Samsung Australia factory data reset](https://www.youtube.com/watch?v=y9zvLSDB6FI), [Apple trade-in preparation](https://www.youtube.com/watch?v=6JHSyt1CqRI), [iFixit S20 Ultra battery](https://www.youtube.com/watch?v=8YeYCVa7Q9g), [iFixit S21 Plus battery](https://www.youtube.com/watch?v=axCXYLE6ilI)
- E-reader and accessory products: [Kindle Paperwhite 10th gen](https://www.amazon.in/All-New-Kindle-Paperwhite-10th-Built/dp/B077454Z99), [Kindle 2019 release](https://www.amazon.com/dp/B07978J597), [Kindle 2022 release](https://www.amazon.com/kindle-the-lightest-and-most-compact-kindle/dp/B0B927ZZ6X)
