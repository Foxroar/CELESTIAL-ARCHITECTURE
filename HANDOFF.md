## Study 1 · Planet Connections

Sage started `review/study-planet-connections` from merged #118 at `c4fa48be4029489785d733325e517dc0c11995a4`. Its tree `0f0279bc7d17c14e347ed0d745b484b5a5b73f0e` matches the tested #118 head. Recovery checkpoint `924f31a42dc49c7d810da091293b062414eb11f1` adds the first direct-selection regression. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8300588839)

Connections shows the aspect pairs from the anchored planet’s existing cycle, in its existing orb order. The selected row shares its fact and cycle index with the wheel and chart detail. The evidence uses the calculated endpoints, the aspect’s exact angle, the measured orb, and the natal limit when available. Vercel Git deployment is disabled for this review branch.

Run `npm run check`, `npm test`, and `python3 tests/chronosphere-touch-browser.py`. The touch suite tests the fictional Mars fixture and a second calculated chart in which Mercury has no aspect pairs. On an iPad, zoom and pan after selecting Mars, choose Mars sextile Jupiter in Connections, close the sheet, then tap Mars once and look for Mars opposition Neptune at the same zoom.

## Chronosphere zoom aperture · draft #118

Sage continued `review/chronosphere-touch-camera` from `7436546e21982ebfd723f6c541cd5d2f735d5c8b`, based on main `d29dd96aa36ccf6e710c4f21ce6b05fa46dbfab2`. The early recovery checkpoint is `1e6bafe621665bf1b54421404c2348dcaa0fdd7b`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8300313967)

The browser regression reproduces a clipped Mars badge at 834 × 1194 on the old head. The zoomed canvas uses the available chart width and preserves the original wheel’s center and scale. Reset restores the round mask and 28° opening pose. The flat imprint uses a separate square canvas. Vercel Git deployment is disabled for this review branch.

Run `npm run check`, `npm test`, and `python3 tests/chronosphere-touch-browser.py`. The browser exercise uses the fictional chart from Data’s handoff. On a real iPad, tap Mars, pinch off-center, pan until the badge crosses the former circular edge, then tap Mars again and check for Mars trine Pluto at step 2.

# Mars A/B regression and frozen reference

Local branch `review/mars-ab-regression` starts at merged #116 `d21dd78d336d58a0ee41a425a97a2c86e49b9776`, tree `0d4e6b8aa16902691242a8bc3ab7b28ef20fc8ca`. It matches the tested #116 tree. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8295076283)

Reproduced before editing. A disposable worktree committed only `public/proof-only-icon.svg` at `b43ad415b493d8d578880e7550ea8a112f95fe5d`. Its normal Mars A/B test failed because the ZIP builder compared the whole committed `public` tree with the #115 tree. The original ZIP still has SHA-256 `4b8c9f6cec3df2661d54b2ffe682a5e3ca18b3fbb56a69876eff096777f4c576`.

Everyday `npm test` now uses `python3 docs/build-mars-ab-review.py --current-source OUTPUT.zip`. This mode generates the two cases from the working tree and records that provenance in `CURRENT-SOURCE.txt`. The default command still validates the pinned source and a clean app tree, then writes the original `APP-COMMIT.txt`. Both modes share reading, fallback and packaging assertions.

The full suite passed with the committed icon addition. The default builder refused the icon commit and a separate untracked app asset. In another disposable copy, commit `d9bca9dd732b070f5feeb375a9bff341f7ce2b84` disabled the contextual Mars passage. The everyday package test rejected the identical-to-baseline passage at its reading assertion. Neither proof change is part of the patch.

The default ZIP rebuild matched the original byte for byte. Both ZIP modes passed Chromium touch checks at 834×1194, 1194×834 and 390×844, plus direct file opening at 834×1194. Review the local patch with Figment. Physical Safari and Fox’s blind comparison remain pending.

---

# Mars A/B iPad review

This review starts from merged #115 `5b173981987c75bab2544a9eb39d97d43a9e79f9`, tree `ff6a7b1139611996fbea1c27518365ccd4fe216d`. An existing Mars A/B branch or worktree was not found. The first working package is recoverable at `7dc443136ce93f731be67149ff701b9d50bcd6ef`. [Data’s review scope](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8283529500)

The builder checks the merged app source and generates both fictional articles through its natal calculator and Chronosphere point reader. The ZIP contains only the review HTML, its app commit and instructions. It opens to A and resets the disclosure when switching or reloading. The three original placement sections are present in each case. The baseline is compared as a complete article when the Sun is absent, duplicated or the time is approximate.

From the checkout, install the exact dependencies with `npm ci --ignore-scripts --no-audit --no-fund`, then run `python3 docs/build-mars-ab-review.py Mars-AB-iPad-Review.zip`. The review ZIP SHA-256 is `4b8c9f6cec3df2661d54b2ffe682a5e3ca18b3fbb56a69876eff096777f4c576`. Run `python3 tests/mars-ab-review-browser.py Mars-AB-iPad-Review.zip` with Playwright Chromium for the extracted package. `tests/mars-ab-seals-browser.py` takes a local app URL and checks all seven seals and their caption setting. The existing full touch suite covers the Mars pilot, measured navigation and exports within the combined app.

On iPad, read A and B with “From your chart” closed. Explain each motivation and where each person might take over. Then reveal the chart evidence. Physical Safari and the blind editorial judgment are pending.

---

# The Dispositor’s Thread · Mars pilot

Sage owns `review/dispositors-thread-mars` from merged #113 `bfda379b4ba33e58694a60595cdd7170304da9af`. Tree `0391b73a106f83b0bbefab3242a2e227cb32f54b` matches the tested #113 head. [Figment’s scope](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8270746102) and [Data’s confirmation of Fox’s physical wheel check](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8270763777) clear the pilot. The separate House 10 sample stays unchanged.

Pushed recovery checkpoint `b8f77e3fa7078c2a11a453af286cef8c84aacbfc`. The Chronosphere chooses one group-show example for Mars in Leo in House 11 using a verified Sun in Cancer in House 10 or Virgo in House 12. The opening, closing and separate sign and house passages retain their base text. “From your chart” holds the measured placement and house citations and the historical convention. The export uses the existing Portrait reading.

Local checks cover calculated fictional charts, reordered evidence, ambiguous evidence, all 1,440 base readings and three touch viewport sizes. The tablet checks compare the Imprint PNG with the rendered image and download the original Portrait report prose. The draft PR records the exact CI commit, matching runnable ZIP and unlabeled editorial pair. Physical iPad acceptance applies to the #113 wheel. The Mars pilot awaits device review.

---

# Natal Wheel iPad Review

The static review mounts the original Chronosphere from merged #112 `3bc7b13b74b0883ffc2b76db46c1799336a307f1`, verified tree `8cb68915574e11016fbcebb27420d1ec0fa7be6c`, identical to tested `1abf79febb00c09992d628bd7259340a5ee42429`. Recovery checkpoint `3730cd3f49dd1604ba9edfd1cccf5414cd67ed78`. [Data’s assignment](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8270089368)

The local ZIP packages the pinned wheel, styles and controls with an existing-engine fictional chart for 2000-08-16 12:00 UTC at 0°/0°. House 1 starts at Scorpio 0° (210° longitude); the exact Ascendant is 237.4604799953788°. It includes Mars in Leo in house 10 and measured connections. The package has no intake, profiles, API transport or remote assets. The full app, current calculations, prose and other review packages are untouched.

The packaged browser tests tap all 12 houses in sequence, cross the first boundary, tap the ASC and a zodiac sign, check Mars and its illuminated sectors and three reading sections, advance to a measured aspect, return, and switch to Moon. They compare the actual downloaded PNG against the on-screen Celestial Imprint and use an unknown-time chart in the test harness to check that houses and angles stay absent. The ZIP includes instructions for private local HTTP and a short physical iPad checklist.

Local ZIP SHA-256 `b06b66a4d9ae7090578f5c905dc88960a3418f2b4b3f9b7637d9d6c3d1adc261`. Standard CI and the matched review artifact will be reported here. Physical iPad Safari and signed-out hosting were not run. No merge, deployment, publication or access changes.

---

# Natal wheel · Counterclockwise houses and focused placement readings

Owner: Data. Base main `43d80bd07b219602b28c479ec79c1ac04203546c`. Review branch `review/natal-house-orientation-and-readings`; PR and exact review commit recorded in GitHub. No merge or production publication authorized.

House 1 begins at nine o'clock at the verified Whole Sign boundary. Increasing zodiac longitude advances counterclockwise, keeping measured planets, aspect geometry, angle tags, selection and the export aligned. Exact ASC remains independently calculated. Missing house evidence retains the existing unanchored wheel. Planet selection presents separate sign and house interpretations followed by integrated prose using the existing original engine; no strength rankings or third-party text. Other reading routes unchanged.

Focused local tests: 15 passed (house-wheel orientation, point reading, placement narrative); JavaScript syntax and Python compilation passed. Full dependency-based suite, browser checks, matching hosted preview and physical iPad Safari remain pending; see PR checks. The local workspace could not clone GitHub due to certificate trust, so source files were fetched at the verified base through the GitHub connector, and only the relevant regression suite ran locally.

---

# Living Sky · The Quiet Sky

From merged #109 at `61493f1392961093b1697252134ea9e785593e5e`, tree-identical to reviewed `957d7354d0f9eb83c1b95e62d1d8330210a6ffb5`. Early recovery checkpoint `bd025267d948c93186785f21aa1da27e164e374c`. [Data’s assignment](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8203851227)

The Quiet Sky appears only in the existing verified-empty branch, alongside the same frozen UTC status. It describes the scope of the 1° window and offers collapsed coverage plus one reflection question explicitly independent of the sky. No trace, export, personal reading or contact card is created for a quiet snapshot.

The fictional 1996-01-27 noon UTC profile at 0°/0° has no qualifying contact at 2000-01-15 10:00 UTC, while the existing 13:00 UTC fixture has two verified Moon contacts. The verifier tests distinguish explicit null from missing evidence. The browser suite checks the quiet panel, missing or malformed responses, partial and failed requests, loading and old responses, unknown or approximate time, one snapshot POST, and exact return to the chart. All 52 focused tests passed. Git deployment is disabled. Physical iPad Safari remains pending.

---

# Living Sky · A Reflection to Keep

Starts from merged #108 at `7c8e92fab85cf4d8982b95031cf76896f9949d13`, tree-identical to reviewed `32533865411b350acbc0d07bc7461a78f62e332d`. Early recovery checkpoint `cd7b01c3d3bfb7956b74ae86275217669bef19f5`. [Data’s assignment](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8203588627)

One explicit action saves the selected verified personal contact as a standalone HTML document. It includes the frozen sky instant, selected measurements and available verified motion, calculation provenance, and the existing cited passage and question or labeled general teaching. It omits the natal timestamp and raw profile data. The document uses escaped text and inline print styling. It contains no executable code or remote dependencies. The filename is generic.

The tests use the measured Mars–Sun square and a single snapshot that has both a Taurus lunar return and a separate Moon–Sun square. They check the exact passage, the distinction between personalized and general symbolism, local download, no requests or storage writes, and a standalone print test. All 51 focused tests passed. Git deployment is disabled. Physical iPad Safari remains pending.

---

# Living Footnotes · Trace the Natal Anchor

Starts from merged #107 at `3413f7cff565d5514fc4564e436d156842696cfb`, tree-identical to reviewed `2378e38d78634e5e1bc13602c9296a96791d86f9`. Early pushed recovery checkpoint `53e0e6af3acbf3e62eccb9fe0b8d709462e0e05e`. [Data’s assignment](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8203369974)

The selected verified personal contact offers one trace button in its evidence area when its fixed natal placement is selectable. The button rechecks the active profile, snapshot, chart fact and destination before closing the lens, selecting that fact through the existing Chronosphere control, and revealing the existing placement detail. Ordinary close still restores the opening view. The explicit navigation does not register the dialog as a reading origin.

In the fictional January 1996 chart, the same moving Moon squares the natal Sun in Aquarius and conjoins the natal Moon in Taurus. The former traces `placement-sun` and the latter traces `placement-moon`. The browser suite exercises both within the existing selector, on same and different routes. Sample mode and One Sky, Different Lives remain outside the personal trace path. All 50 focused tests passed. Git deployment is disabled. Physical iPad Safari remains pending.

---

# One Sky, Different Lives

From merged #106 at `f66389a580dbfa1ad6c0cd7be3eb4047ac2453f1`, tree-identical to reviewed `6a7f02fc38f274123d170488041230797a8fbbfb`. Early recovery checkpoint `b49ab77c2dd60d124d326b1cd441cb5b4e285145`. [Data’s assignment](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8203184443)

The optional disclosure in Chart → Living Sky sample presents shared measurements once and then compares the existing first- and seventh-house Taurus Moon passages. It opens collapsed beneath the original Mars–Sun sample. No API POST or saved chart is needed. Closing the dialog clears both fictional readings.

Both births use 1996-01-27 12:00 UTC, latitude 0°, and longitudes 0° and 180°. The independent #101/#104 evidence puts the eastern horizon at 38–39° in Taurus and 218–219° in Scorpio respectively. At 2000-01-15 13:00 UTC, both fixtures have natal Moon 37.20016370673321°, moving Moon 37.15437703826099°, and an orb of 0.04578666847220347°. The existing chart and snapshot engines regenerate each fixture via `node examples/one-sky.mjs`. Before displaying any prose, the sample path verifies both charts, the shared geometry and each exact citation through the existing selectors.

The first-house passage explores how you find your own pace when entering a gathering. The seventh-house passage asks what makes a shared cooking ritual worth keeping. The reflection registry and personal API are unchanged. All 49 focused tests passed. Git deployment is disabled for this review. Physical iPad Safari remains pending.

---

# Sky Mirror · The Complete Four Corners

Base: merged #105 `f8db410495ab2b9f5aabbd069554dbea5e379aab`, tree-identical to `ceb5d0d89cd7b79bb7310c2adad06064c2bc34a6`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8202950270)

## Fixture matrix

Every fictional birth is at noon UTC, latitude 0°. Longitude by house: 1 at 0°, 4 at 90° W, 7 at 180°, 10 at 90° E. Direct Astronomy Engine 2.1.19 calls supply the lunar longitudes. For each observer, rotate ecliptic-of-date unit vectors through Rotation_ECT_EQD and Rotation_EQD_HOR and find adjacent degrees where unrefracted altitude goes from positive to negative at eastern azimuth. The four horizon brackets per row are in house order 1/4/7/10.

| Moon | Date of birth | Sky UTC | Natal Moon | Moving Moon | Orb | Eastern brackets |
|---|---|---|---:|---:|---:|---|
| Aries | 1995-01-07 | 2001-01-29 12:00 | 3.6830727917447126° | 3.778213417096888° | 0.0951406253521756° | 17–18°, 285–286°, 197–198°, 105–106° |
| Taurus | 1996-01-27 | 2000-01-15 13:00 | 37.20016370673321° | 37.15437703826099° | 0.04578666847220347° | 38–39°, 303–304°, 218–219°, 123–124° |
| Gemini | 1995-03-08 | 2001-01-07 00:00 | 67.42665532165103° | 67.28972829054032° | 0.1369270311107016° | 76–77°, 344–345°, 256–257°, 164–165° |
| Cancer | 1995-04-07 | 2001-01-09 04:00 | 99.10851356579337° | 99.2969604437368° | 0.18844687794342008° | 104–105°, 16–17°, 284–285°, 196–197° |

Checkpoint test plan: verify all 16 real snapshots and exact citations, compare same-sign and same-house entries, reject mismatches and preserve teaching outside the pilot. Exercise representative keyboard and touch journeys in full three-viewport CI. Add only Aries 7/10, Gemini 4/7/10 and Cancer 4/7. Keep deployment disabled.

Early pushed recovery checkpoint `42a75d7efbeba5a1a8573e19719012ed7be18c42`. Tested editorial increment `fd0583f`. The table below describes what each return invites the reader to reconsider. Bold cells are new.

| Moon | 1 · Entering a situation | 4 · Home and belonging | 7 · Reciprocity | 10 · Public responsibility |
|---|---|---|---|---|
| Aries | Ask to read a line at rehearsal | Name the need behind moving the first bag | **Offer a route and leave space for a walking partner’s wish** | **Give a clear first signal so a sound crew can act** |
| Taurus | Find a seat and choose a pace | Unpack a quilt that feels like home | Revisit how two people share the cooking | Choose which promise to carry as hall keyholder |
| Gemini | Try a more accurate answer aloud | **Make room at home for two versions of a family story** | **Clarify what “soon” means before both people plan around it** | **Give the team words for what is settled and what is open** |
| Cancer | Share the story behind a dish on your own terms | **Notice inherited care at the sink and give yourself some of it** | **Ask what support someone wants this year before making plans** | Turn a first-shift memory into a welcome others can give |

Scope ends at these 16 cells. Other verified sign and house contexts retain the general teaching path. All 47 focused tests passed. The draft PR records exact-head CI and matching archives. Physical iPad Safari remains pending.

---

# Sky Mirror · Weaving the Context

From merged #104 at `c85e7124cc82db59b333b28ad248947641c8d1c6`, tree-identical to tested `99882dc185f836c8fc623e9b6fd675879364d10e`. Early pushed checkpoint `bc055d8422f09ae4dcbef925e4b60a66bfdbe732`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8195275140)

### Reviewed lunar-return contexts

Each cell describes the familiar gesture the reader is invited to reconsider when the moving Moon meets the natal Moon. Bold cells are the two additions. Dashes and unlisted placements have no reviewed personal lunar-return passage.

| Natal Moon | 1 · entering a situation | 4 · making a home | 7 · sharing care | 10 · public responsibility |
|---|---|---|---|---|
| Aries | Ask to try a line at rehearsal | **Reclaim a quiet corner by voicing the need behind the first move** | — | — |
| Taurus | Take a seat and choose the pace of a greeting | Unpack a familiar quilt for a private evening | Revisit who cooks a shared supper | Choose which promise to keep as hall keyholder |
| Gemini | Revise an answer aloud to discover what feels true | — | — | — |
| Cancer | Share the memory behind a dish when introducing yourself | — | — | **Turn the memory of a bewildering first shift into a welcome others can offer** |

**Aries, fourth house.** Moving the first bag can help the reader recognize a need for a place to sit at home. Aries in the first house uses initiative to express a preference in front of strangers. Taurus in the fourth finds belonging through the feel of a familiar quilt.

**Cancer, tenth house.** Walking a new volunteer to their station turns a personal memory into a practice another leader can carry. Cancer in the first house chooses how much of a memory to share in an introduction. Taurus in the tenth considers which duties to keep when people rely on an established routine.

### Independent evidence

Synthetic births use noon UTC and latitude 0°. Direct Astronomy Engine 2.1.19 EclipticGeoMoon calls give the natal and transit longitudes below. At birth, rotating ecliptic-of-date unit vectors into the observer’s horizontal frame with Rotation_ECT_EQD and Rotation_EQD_HOR brackets the eastern horizon independently of the app’s chart calculation.

| Context | Birth and longitude | Snapshot UTC | Natal Moon | Moving Moon | Orb | Eastern crossing |
|---|---|---|---:|---:|---:|---|
| Aries 4 | 1995-01-07, 90° W | 2001-01-29 12:00 | 3.6830727917447126° | 3.778213417096888° | 0.0951406253521756° | 285–286°, Capricorn; altitude +0.28193° to −0.71160°, azimuth 112.59–112.48° |
| Cancer 10 | 1995-04-07, 90° E | 2001-01-09 04:00 | 99.10851356579337° | 99.2969604437368° | 0.18844687794342008° | 196–197°, Libra; altitude +0.55017° to −0.37329°, azimuth 96.29–96.68° |

All 46 focused tests passed. The draft PR records the exact-head CI and matching archives. Physical iPad Safari remains pending. Git deployment is disabled on the review branch.

---

# Sky Mirror · Four Corners

From merged #103 at `4514a90ec00afcc65dad9d9460bedbd1324b1bcb`, tree-identical to reviewed `6c793616b115a5a93577c56ec1f6e1a03946f8e7`. Early pushed recovery checkpoint `53d0c34cfaba142d9678ea8535331f3f8434e715`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8195017590)

Only the two new reading entries change application behavior. The existing lunar-return citation matches the complete verified evidence, including its natal house and source. The unsupported-house browser fixture now uses 45° east (Gemini rising, Taurus in house 12).

| Whole Sign house | Birthplace longitude | Eastern ecliptic crossing | Editorial example |
| --- | ---: | --- | --- |
| 1 · Self-expression | 0° | 38–39°, Taurus | You find a seat and decide how you want to enter the conversation. |
| 4 · Home | 90° W | 303–304°, Aquarius | In a room full of moving boxes, you unpack the quilt you used to read under. You choose what makes this new place yours. |
| 7 · Reciprocity | 180° | 218–219°, Scorpio | A familiar supper gives two people a chance to decide how they want to share the cooking. |
| 10 · Public responsibility | 90° E | 123–124°, Leo | People know the hall will open when you say it will. You decide which part of that promise you want to keep carrying. |

All four fictional births use 1996-01-27 at noon UTC, latitude 0°. Direct Astronomy Engine 2.1.19 EclipticGeoMoon calls at birth and at the snapshot on 2000-01-15 13:00 UTC yield 37.20016370673321° and 37.15437703826099°. The shorter arc is 0.04578666847220347°, within the existing 1° window. To verify each rising sign independently, rotate ecliptic-of-date unit vectors through Rotation_ECT_EQD and Rotation_EQD_HOR for the birthplace, then inspect unrefracted HorizonFromVector coordinates. Across 303–304° the altitude decreases from +0.72355° to −0.24866° at azimuths 109.49–109.25°. Across 123–124° it crosses the same altitude bounds at azimuths 70.51–70.75°. Both are eastern crossings. The app’s natal Ascendants independently fall within the corresponding brackets.

All 45 focused tests passed. The draft PR records exact-head checks and archives. Physical iPad Safari remains pending. Git deployment is disabled on this review branch.

---

# Sky Mirror · Four Elements

Review branch `review/sky-mirror-four-elements` starts at merged #102, `ecf4bafcf45b7c789105086c9c53838613dbd7cd`, tree-identical to `27e479673e474e9883ec9a78134a5efcc612cc5a`. Early remote checkpoint `96e4e9b94d3ac67b8b597e1621dd3da0fd189c82`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8194771823)

Three added passages use the existing lunar-return citation and selector. Each is eligible only for its verified tropical Moon sign in Whole Sign house 1. Existing Taurus first- and seventh-house passages retain their texts and citation versions. Each fictional birth below is at 12:00 UTC at latitude 0°, longitude 0°. Direct Astronomy Engine 2.1.19 EclipticGeoMoon longitude calls supplied the independent references. Each native chart fact identifies the expected sign and house. Independently transforming the sign-boundary vectors from the ecliptic of date to the local horizon at birth placed the sign’s leading boundary above and trailing boundary below the eastern horizon in each case, confirming the rising sign.

| Sign | Birth date | Frozen sky (UTC) | Fixed longitude | Moving longitude | Orb |
| --- | --- | --- | ---: | ---: | ---: |
| Aries | 1995-01-07 | 2001-01-29 12:00 | 3.6830727917447126° | 3.778213417096888° | 0.0951406253521756° |
| Gemini | 1995-03-08 | 2001-01-07 00:00 | 67.42665532165103° | 67.28972829054032° | 0.1369270311107016° |
| Cancer | 1995-04-07 | 2001-01-09 04:00 | 99.10851356579337° | 99.2969604437368° | 0.18844687794342008° |

The Aries reading explores acting on a preference at a first rehearsal. Taurus finds a comfortable pace on arriving at a gathering. Gemini discovers a need by revising an answer aloud. Cancer chooses how a family memory can introduce the person who brought a dish. All four concern the first-house question of how to enter a situation on one's own terms. The browser checks one new placement at each of the three viewport sizes alongside the existing two-contact, fallback and Classic-return journeys. See the draft PR for exact-head CI and the runnable ZIP. Physical Safari was not tested. Deployment is disabled for this branch.

---

# Sky Mirror · The Lunar Return Reflection

Review branch `review/lunar-return-reflection` starts from merged #101, `dd36012ebde7b3f7dd1472f3b8038e540e912597`. The tree matches the tested #101 head. Early pushed checkpoint `d8a656b2a0589412446d016237b337c8696bd097`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8171325396)

The API supplies an optional versioned citation alongside the existing lunar-return record. Sky at a Glance first verifies the geometry and selected chart as before. A personal passage requires a citation matching the entire selected evidence, including the natal house and both instants. A verified return with no matching passage offers collapsible general lunar-return symbolism. No additional requests or sampling.

The #101 fixture below supplies the reference geometry. At the same birth instant and latitude, changing only longitude from 0° to 180° preserves the geocentric Moon and changes the rising sign. Independently rotating ecliptic-of-date vectors to the local horizon with Astronomy Engine 2.1.19 brackets the eastern horizon crossing at 38–39° (Taurus) and 218–219° (Scorpio), respectively. The chart fact confirms the Taurus Moon in Whole Sign houses 1 and 7. A third longitude of 90° puts this Moon in house 10 and exercises the general teaching fallback.

First-house excerpt: “On one visit, settling in quietly might be just what you need. On another, you might already know whom you want to greet.” Seventh-house excerpt: “Perhaps the part you treasure is standing at the counter together.” Each passage has one optional question.

The draft PR records exact-head CI and its matching ZIP. Physical Safari was not tested. Branch deployment is disabled.

---

# Sky Mirror · First natal Moon contact

Review branch `review/sky-mirror` starts at merged #100, `fbaa8f24c2acb4816629b0a26e58eafcd6fbe4ba`, tree-identical to tested `c1fe692711a9e22ef8e204fedf82a4281ea78fdb`. Early pushed checkpoint `1c4a18bb72271c3c96c9d474994ec293ecfac640`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8171036223)

The snapshot adds a versioned `lunarReturn` sidecar for a moving Moon conjunction to the fixed natal Moon within the inclusive 1° window. It reuses the measured lunar longitude from the Sun comparison. The browser verifies the independent sidecar against that same moving endpoint, the natal chart and the frozen time. An expected, explicit null represents a verified miss. A missing or inconsistent record is unavailable.

## Fictional reference

Birth on 1996-01-27 at 12:00 UTC, 0°/0°. Direct Astronomy Engine 2.1.19 calls with `EclipticGeoMoon(instant).lon` yielded the fixed Moon longitude 37.20016370673321° and the moving Moon longitude 37.15437703826099° on 2000-01-15 at 13:00 UTC. The independent shorter arc is 0.04578666847220347° using 180° minus the absolute difference between 180° and the unsigned longitude gap. The fixed Sun is 306.83066176060396° from `Ecliptic(GeoVector('Sun', instant, true)).elon`, so the same moving Moon squares the natal Sun at 0.3237152776570156° from exact. The app’s natal Moon fact is Taurus, Whole Sign house 1. Comparisons allow 1e-12° for floating-point normalization and arithmetic. The 14:15 UTC fixture has only the lunar return (0.6828025885367879°); at 10:00 UTC no contact qualifies.

Both Moon targets can coexist in Sky at a Glance and open their own plotted endpoints and evidence from one POST. The lunar return is measurement-only. Exact-head CI and the runnable ZIP are recorded in the draft PR. Branch deployment is disabled. Physical Safari was not tested.

---

# Living Sky · Sky at a Glance

Review branch `review/sky-at-a-glance` starts at merged #99, `0bd2ef2569dd4c8ca1dd1ad0125aac3de6b7bdac`, tree-identical to tested `77be21783ba37a276f2c5d0726b8e1e5cb1d4c50`. Early pushed checkpoint `beac360f4a430ad80dc8d842a4ac3d7d94ee9292`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8170833506)

The Personal Sky Lens replaces its dropdown with buttons grouped by relative astronomical movement. Each button uses the selected snapshot’s measured aspect and the same six-decimal orb shown in the evidence. Native buttons announce selection and open the existing evidence and reading for that contact on the same snapshot. Existing selection order and Together are preserved. Invalid or missing slower-body records are withheld and identified as unavailable even when other contacts verify. A verified snapshot with no close contacts retains its separate empty state.

Browser coverage checks exact labels and orbs, mixed eligibility, one and zero qualifying contacts, rejected chart and contact evidence, keyboard and touch, no extra POST, fit at three viewport sizes, existing reading priority and exact Classic return. Check exact-head CI and matching ZIP in the draft PR. Branch deployment is disabled. Physical Safari was not tested.

---

# Living Sky · Understand Every Verified Contact

Review branch `review/verified-contact-teaching` starts at merged #98, `f64dfff2b67134e1749478fdb0fb15a32ffdc938`, tree-identical to tested `122ed15cc07181e98667124afc131660aacf4932`. Early pushed checkpoint `be8e40ed04c92d26b711e4c21902ee961d5b2875`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8169671318)

Select a verified contact in the Personal Sky Lens without a reviewed personal passage. The optional teaching note explains the selected moving-body/aspect combination in relation to the natal Sun. The measurements still show the natal sign and available house. Teaching makes no claim about the meaning of that individual placement. Example excerpt for Mars square Sun. “Rushing to finish a repair can work against the goal of making it last.”

All thirteen notes are local to the browser. A reviewed personal passage takes priority. A stale citation permits general teaching only when the selected contact itself passes the existing chart, timestamp and geometry checks. The suite exercises all thirteen supported keys with measured fixtures, plus fallback and personal switching, missing and stale citations, mismatched chart evidence and unavailable contacts. Exact-head CI and ZIP links are recorded in the draft PR. Physical Safari was not tested. Branch deployments are disabled.

---

# The Long Arc · Saturn Reflections

Review branch `review/saturn-reflections` starts at merged #97, `1335a4a513d3d183ca781a17052082aac48c4f07`. Its tree matches the reviewed `d2ae7a6d7f772192b2fc7078e0f647a22695cefe`. Early pushed checkpoint `0e53db74ee2ad69afbc27a240788081a576adc45`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8169371421)

Select a measured Saturn contact in Personal Sky Lens. A tropical Taurus Sun in verified Whole Sign house 10 can receive one of two symbolic readings. Each carries a separate, aspect-specific version and cites the selected contact in full. A missing or mismatched citation leaves the geometry visible. The browser checks both readings, contact switching, request count and return to Classic.

| Verified contact for the fictional 1996 birth below | Editorial specimen |
| --- | --- |
| Conjunction · 2000-11-15 12:00 UTC · orb 0.0032873354° | A potter offered a café commission chooses a batch size that leaves time to shape each handle. “The size of the promise can be part of the craft.” |
| Opposition · 2014-12-04 12:00 UTC · orb 0.0199805347° | A gardener asked to chair meetings can offer a grower’s report. The group gets the gardener’s knowledge while responsibility for running the meeting can sit elsewhere. |

A second synthetic birth on 1997-05-18 at noon UTC, at latitude and longitude zero, also has a tenth-house Taurus Sun. Direct Astronomy Engine longitudes give a natal Sun of 57.5825710644819° and respective orbs of 0.2389328593° and 0.2556260586°. Neither reading can use a citation from the other birth. The earlier geometry handoff below records the original reference values. Exact-head CI and review artifacts are linked in the draft PR. Physical Safari was not tested.

---

# Living Sky · The Long Arc

Review branch `review/saturn-long-arc` starts at merged #96, `6ca626047fdd06569f1e51c24976928fdde29b8a`, tree-identical to tested `eb8a17d4229bbb45df84dd78380b01dab3be6377`. Early pushed checkpoint `e886414f9fc4e211c19e100733096789d9f11485`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8169157659)

The existing snapshot adds a separate `saturnSun` record at version `saturn-sun-contact/1`. It is null when Saturn is outside the inclusive 1° window around 0° and 180°. Verified records use the existing selector and plotted endpoints. Saturn shows measurement only. The existing Moon, Mars, Jupiter and Together contracts stay in place.

## Independent geometry specimens

The fictional birth is 1996-05-18 12:00 UTC at 0°/0°. The fixed Sun is 57.81821658836558°. Outside the app wrapper, direct Astronomy Engine 2.1.19 calls to `Ecliptic(GeoVector(body, instant, true)).elon` supplied tropical geocentric longitudes of date. A daily noon scan over 2000–2001 and 2011–2015 found the following specimens. The reference shorter arc uses 180° minus the absolute difference between 180° and the unsigned longitude gap. Each orb is the absolute difference from its target. Tests allow 1e-12° for floating-point differences in the independent arithmetic.

| UTC | Aspect | Saturn longitude | Separation | Orb |
| --- | --- | ---: | ---: | ---: |
| 2000-11-15 12:00 | Conjunction | 57.82150392377984° | 0.0032873354142566313° | 0.0032873354142566313° |
| 2014-12-04 12:00 | Opposition | 237.8381971230806° | 179.98001946528498° | 0.019980534715017484° |

The browser fixture at 2000-11-03 01:00 UTC has a Saturn conjunction at 58.80345056983231° and a simultaneous Moon trine. It exercises switching from an existing phase display to Saturn geometry without another request. The opposition also exercises Saturn as the sole qualified contact. Both return to the same Classic chart position, selection and focus. Physical iPad Safari remains untested. Git deployment is disabled for this branch.

---

# The Slower Rhythm

From merged #95 at `853201978cf57abf00eca7a4abc926e1a9202140`, tree-identical to reviewed `d868e5b770e88a1c718a60317111c0c36bf9305d`. Early recovery checkpoint `a8edd6c18eff67ebb11c5f8c92eabba14afa2eac`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8168861938)

The personal Sky Lens checks a separate Jupiter motion record against the selected conjunction, including its natal source and sky instant. Expand the measured orbs to inspect the three samples. Unverified or absent phase evidence leaves the measured conjunction and eligible reflection available.

Independent Astronomy Engine 2.1.19 references below use Ecliptic(GeoVector(Jupiter, instant, true)). Each row holds the synthetic natal Sun fixed. Both births are at noon UTC at 0°/0°.

| Natal date and Sun | Sky center UTC | Jupiter −6 h | Center | Jupiter +6 h | Sampled motion |
|---|---|---:|---:|---:|---|
| 1996-05-18, 57.81821658836558° | 2000-06-19 16:00 | 57.66262401714671° | 57.71746746829021° | 57.77225714585631° | Approaching exact |
| Same | 2000-06-21 16:00 | 58.0998474714115° | 58.15425164750976° | 58.20859954516402° | Moving away |
| 1996-05-30, 69.34714536735919° | 2000-11-01 12:00 | 69.4952513432035° | 69.46978185394224° | 69.4441607285581° | Retrograde, approaching exact |

Six hours resolves steps of roughly 0.025° to 0.055° in these specimens. The 0.001° dead band is a conservative editorial threshold for near-exact or near-station samples. A six-hour step of 0.1° or more is withheld as outside this pilot’s trusted range. Both unrounded orb changes must clear the dead band in the same direction and all signed residuals must stay on the same side of exact. The synthetic guard tests cover crossing, wrap, reversal, tiny and unusually large steps. Three samples do not establish continuous monotonicity or duration.

31 focused tests passed. The review PR records exact-head CI and the archives. Physical iPad Safari remains pending. Git deployment is disabled for the branch.

---

# Living Sky · A Wider Horizon

Review branch `review/a-wider-horizon` starts at merged #94, `ae602504c46622d2b79d856d09fe61351272d7a3`, tree-identical to tested `bd9905d963a541303aec67729cdce8ba324b4edb`. Recovery checkpoint `7f37aebcd8e0df01b07b4e24830a9b506ca3aac9`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8168599015)

One individual passage and optional question use a separate versioned citation for the selected moving Jupiter conjunction to a verified tropical Taurus Sun in Whole Sign house 10. The existing Jupiter geometry record still renders when the editorial citation fails validation.

Both fictional births are at noon UTC and 0°/0° on May 18. At sky instant 2000-06-19 16:00 UTC, the independent Astronomy Engine Jupiter longitude is 57.71746746829021°. The 1996 Sun is at 57.81821658836558°, with a 0.10074912007537051° conjunction orb. The 1997 Sun is at 57.5825710644819°, with a 0.13489640380831247° conjunction orb. Each response cites its own exact evidence.

**Editorial specimen.** “You might visit once and see what the work asks of people before you decide how much of yourself to give.”

The draft PR records exact-head CI and matching ZIPs. Physical iPad Safari remains pending. Git deployment is disabled for the review branch.

---

# Living Sky · Longer Rhythms: first Jupiter contact

Review branch `review/living-sky-jupiter` starts at merged #93, `a6c9c67e5c1c5970863c612ca752786ea166b64d`, tree-identical to tested `d98cfd1dee822b41fc22f45d4cf488b7fd6f0fd7`. Recovery checkpoint `0fe4e2c0621ac241233506a11763f2a95c89ff76`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8168276087)

The separate `jupiter-sun-conjunction/1` record carries geometry and provenance for an exact-time personal snapshot. The existing selector adds the option only after validating the record and keeps Mars or Moon first when either qualifies. This proof provides the measured contact alone.

The fictional natal birth is 1996-05-18 noon UTC at 0°/0°. Direct Astronomy Engine 2.1.19 calls to `Ecliptic(GeoVector(body, date, true)).elon` give natal Sun 57.81821658836558°. At 2000-06-19 16:00 UTC Jupiter is 57.71746746829021°, giving 0.10074912007537051° separation and orb from exact conjunction. Moon also qualifies at that instant. At 12:00 UTC the same day Jupiter qualifies alone at 0.1373054672553593° from exact. At 2000-01-01 12:00 UTC Jupiter is 25.254199844874247°, 32.56401674349134° away, and the sidecar is null. The UI displays rounded values.

The draft PR records exact-head CI and matching ZIPs. Physical iPad Safari remains untested. Git deployment is disabled for the branch.

---

# Living Sky · The Moon’s complementary rhythms

Review branch `review/moon-complementary-rhythms` starts at merged #92, `c0fb79bd349b81058ab63cb499de9ecc2af9e760`, tree-identical to tested `3eeb1dcbb787ac543f076986da1a3bbb38846945`. Recovery checkpoint `12d69f6c5fbdfc8c613a92031691cf730f64d1c3`. [Data’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8168027903)

The two versioned individual readings require a moving Moon and the same confirmed tropical Taurus Sun in Whole Sign house 10 as the verified snapshot. The existing individual selector and citation path serve both readings.

| Frozen UTC sky | Contact and measured orb | Editorial specimen |
| --- | --- | --- |
| 2000-01-07 17:00 | Moon trine Sun · 0.757130° | “You know where the chairs go, and setting them out feels almost restful.” |
| 2000-01-02 16:00 | Moon opposition Sun · 0.554548° | “You might keep the check-in you promised and tell someone you trust what you’d like for yourself afterward.” |

The fictional fixture is 1996-05-18 noon UTC at 0°/0°. An independent 12:10 UTC birth at the same place has the same sign and house with Sun 57.8249058720°. Direct Astronomy Engine positions give orbs of 0.7638191012980542° and 0.5612376593849149° in table order. Each reading is bound to its actual profile and sky instant.

The draft PR records exact-head CI and matching ZIPs. Physical iPad Safari remains pending. Git deployment is disabled for this review branch.

---

# Living Sky · contrasting Two Currents

Review branch `review/contrasting-two-currents` starts at merged #91, `3bbeb3fd560570b947e419d443a4a61f7dabea65`, tree-identical to tested `6cded4e92f1c8044837771c5e9419943e190f62b`. Early pushed checkpoint `c7084338bca2ed93bb7b76861a81a83c2cc8d453`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8167425944).

The original conjunction/sextile citation remains `two-currents/1`. The second pair uses `two-currents-dual-square/1` and references the original Mars and Moon square citations. Both require the same verified fixed Sun, source and sky instant. Motion directions are displayed only from their separately verified samples.

## Editorial specimens

Both examples use a fictional birth on 1996-05-18 at 12:00 UTC, coordinates 0°/0°, and a tropical Taurus Sun in Whole Sign house 10 at 57.8182165884°.

| Frozen sky | Measured contacts | Symbolic excerpt |
| --- | --- | --- |
| 2000-04-30 20:00 UTC | Mars conjunction 0.092090° orb, moving away. Moon sextile 0.547364° orb, approaching exact. | “You keep the care and judgment that make the work yours, and you get to accept a little company for the final stretch.” |
| 2000-09-12 00:00 UTC | Mars square 0.985269° orb, approaching exact. Moon square 0.871031° orb, moving away. | “Give yourself that pause. When you come back, you could show a colleague where the snag begins and agree on who will take the next repair.” |

The independent 12:10 UTC birth gives the same Whole Sign house and a Sun at 57.8249058720°. Direct calls to Astronomy Engine 2.1.19 yield orbs of 0.991958° and 0.864342° at the same September sky instant. The app issues separate citations for that birth.

The review PR carries exact-head CI and archives. Physical Safari remains untested. Git deployment is disabled for this branch.

---

# Living Sky · two currents, one reflection

Vesica resumed `review/two-currents` at Sage’s checkpoint `f67885126feb1a65687a5970eef332d5fcab2449` from merged #90, `bd4cd7152b104ecb390ecf03396a15b4c0d04aae`. Early pushed UI checkpoint `cec3cd0914b178b41602c6cbf618758e3ff797d7`. [Data’s task](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8166383880).

The optional Together disclosure is inside the personal snapshot. It appears only after both individual contacts and the paired citation verify. It shows each orb and each verified sampled direction before the symbolic passage. Individual selection, phase details and closing behavior use the existing controls.

## Editorial specimen

Fictional natal chart at 0°/0°, 1996-05-18 12:00 UTC, Taurus Sun 57.818217° in Whole Sign house 10. At 2000-04-30 20:00 UTC the Mars conjunction is 0.092090° from exact and moving away. The Moon sextile is 0.547364° from exact and approaching exact. Both sampled directions are verified separately. The 1997-05-18 profile at the same coordinates and local time yields its own evidence and orbs of 0.327736° and 0.311718°.

“Picture a piece of work you’re almost ready to put your name to. You might know exactly which detail deserves one last check. Someone who has watched you work might offer to sit with you while you make it. There can be room for both gestures at the same table.”

Optional question. “What part would you like to see through yourself, and what kind of company would feel welcome?”

The review PR records exact-head CI and archives. Physical Safari remains untested. Git deployment is disabled for this branch.

---

# Living Sky · sampled temporal phase

Sage recovered from merged #89 at `c3c3515f04dd5a6eac14aa215a78c9ac5939b921`, identical to tested `9debc3db917550ac2e0ace577c5ce9eb1d92584a`. Branch `review/living-sky-temporal-phase`. Early pushed geometry checkpoint `ddaf29121bae8737a7e0156bba9bde5de76dedd7`. [Figment’s task card](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8166118529).

At one requested personal snapshot, measure the qualifying Moon or Mars longitude ten minutes before and after the central instant. Hold the natal Sun, directed body and target angle fixed. Sample orbs may extend beyond the one-degree selection window. Use unrounded degrees throughout. Signed shorter steps must agree in direction, exceed 0.0001° and stay below 1° per ten minutes. All three samples must stay on the same side of the oriented exact point, farther than 0.0001° from exact. Absolute residuals must decrease on both sides for applying or increase on both for separating by more than that tolerance. These are conservative sampling thresholds, not an estimate of ephemeris accuracy. Three samples cannot establish monotonic motion at every intervening instant.

### Evidence specimen

Fictional birth at noon UTC, 1996-05-18, 0°/0°. Fixed Sun 57.818217°. For the sky at 2000-04-30 20:00 UTC, choose either contact in the existing selector and expand its measured orbs. The single response supplies all three samples; each row in the lens includes the UTC instant, moving longitude, separation and orb.

| Contact | Orb 19:50 | Orb 20:00 | Orb 20:10 | Verdict |
|---|---:|---:|---:|---|
| Mars conjunction Sun | 0.087198° | 0.092090° | 0.096983° | Moving away |
| Moon sextile Sun | 0.639709° | 0.547364° | 0.454997° | Approaching exact |

The same birth on 2000-09-12 00:00 UTC has two qualifying squares with the opposite verdicts for those bodies. Independent direct Astronomy Engine references for both instants are in the tests. A third fictional case uses the natal Sun for 1996-02-29 noon UTC, same location. On 2003-07-29 at 07:30, 07:40 and 07:50 UTC the moving Mars longitudes were 340.13408092°, 340.13408111°, 340.13408065°. This near-station reversal gives Indeterminate.

The versioned phase record is separate from the five reviewed readings and legacy geometry. Missing or unverifiable records give no directional label or sample details. The pinned single-instant sample keeps its original indeterminate phase. Stop here for Fox's review; see the PR for final head, CI and archives. Physical Safari and safe-preview synchronization remain pending.

---

# Living Sky · two personal aspect readings

Review branch `review/living-sky-aspect-readings` starts at merged #88, `4f039ecfbfb9597f46d014ce12b68fed1c89c04d`, tree-identical to tested `2bc8a0ef5f4445754b8bf76661e52767193f0f07`. Early pushed editorial checkpoint `345566b098c32147093b22b801c397b20758761e`. [Figment’s task card](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8165761259).

The two new symbolic passages apply to a verified tropical Taurus natal Sun in Whole Sign house 10. The snapshot response adds `aspectReflections` keyed by moving body. Each citation includes its editorial version, context and full unrounded evidence. The existing selector first verifies the profile, instant, endpoints and aspect, then checks the citation against that evidence before showing the passage and optional question. Older responses without these citations can still show the measured geometry. The square contracts and fictional specimen retain their existing readings.

## Editorial specimens for Fox

Both new readings use the fictional 1996-05-18 noon UTC birth at 0°/0° and the frozen 2000-04-30 20:00 UTC sky verified below. Fixed Sun 57.818217°. The square excerpts come from their respective qualifying square snapshots.

| Moving body | Existing square passage | New passage in the same natal context |
| --- | --- | --- |
| Mars | “Fixing it quietly might keep things running today, yet leave everyone dependent on you for the next repair.” | **Conjunction, 0.092090° orb.** “With the pen already in your hand, the wish to finish can feel a lot like readiness. Turning that energy toward one final test gives it a precise job.” |
| Moon | “Imagine arriving to lead a familiar meeting on a morning when you would welcome a few quiet minutes before anyone needs your attention.” | **Sextile, 0.547364° orb.** “Picture someone offering to sit beside you while you prepare for a difficult conversation. They need no part in the conversation itself. Their company might make the preparation feel a little less lonely.” |

At the same sky instant, a second fictional birth on 1997-05-18 at noon UTC at 0°/0° gives a tenth-house Taurus Sun at 57.582571°. Its Mars orb is 0.327736° and its Moon orb is 0.311718°. Each reading cites this second chart’s own evidence.

Stop for Fox’s review. The PR records the final tested head, CI and runnable archive. Physical Safari remains untested. Deployment is disabled for the branch.

---

# Living Sky · five major aspects

Vesica’s `review/living-sky-major` starts at merged #87, `cb6886562fc985f2962d8d545caa6ec8bd4c15b8`, tree-identical to its tested head. Early pushed checkpoint `867b8ac246af99174728d26c0b614ef4dc2953ba`. [Figment’s task card](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8165271185).

The new `majorContacts` collection is versioned separately from `personal-squares/2`. Its Mars and Moon entries reference the corresponding verified endpoints in that response. Each entry identifies the directed aspect and its measured geometry, or is null when none qualifies. The selector checks both entries against the active profile and the unrounded geometry before displaying either. The one-degree limit applies inclusively at 0°, 60°, 90°, 120° and 180°. Only qualifying square records can carry the existing reviewed readings.

## Independent reference fixtures

Fictional natal Sun at 57.8182165884°, calculated for 1996-05-18 12:00 UTC at 0°/0°. An independent hourly search called Astronomy Engine 2.1.19 directly outside the snapshot and its aspect helper. It used tropical geocentric ecliptic longitudes of date, `EclipticGeoMoon` for Moon and `Ecliptic(GeoVector(body, instant, true))` for Mars and Sun. The reference shorter arc was computed as 180° minus the absolute difference between 180° and the unsigned longitude difference. Six-decimal reference checks allow 0.0000005° for rounding. The production classification always uses full precision.

| Frozen UTC instant | Contact | Moving longitude | Separation | Orb |
| --- | --- | ---: | ---: | ---: |
| 2000-04-30 20:00 | Mars conjunction natal Sun | 57.910307° | 0.092090° | 0.092090° |
| 2000-04-30 20:00 | Moon sextile natal Sun | 357.270853° | 60.547364° | 0.547364° |
| 2000-01-02 16:00 | Moon opposition natal Sun | 237.263668° | 179.445452° | 0.554548° |
| 2000-01-07 17:00 | Moon trine natal Sun | 297.061087° | 120.757130° | 0.757130° |

For the same birth at 2000-09-14 07:00 UTC, the selector switches between a reviewed Mars square (0.463361° orb) and a measurement-only Moon sextile (0.484849° orb). At 2000-01-02 15:00 UTC neither body qualifies. The browser suite also retains the prior simultaneous squares, the disabled-option keyboard check, stale-response isolation and exact return to Classic. The PR links exact-head CI and its runnable archive. Physical Safari remains untested. Deployment is disabled on this branch.

---

# Living Sky · first lunar contact

Review branch `review/living-sky-lunar` starts at merged #86, `151a93465c27305cffeeddf0e9a2f8e4ae5737e0`, tree-identical to its tested head. Early remote checkpoint `17bc271828eb566f573d2b06d625c7a47f13bcdd`. [Figment’s task card](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8141185251).

The personal snapshot measures moving Mars and Moon against the same fixed natal Sun. The response adds version `personal-squares/2` and a separate `moonSquareSun` record. Legacy callers still read Mars from the top-level evidence and reflection. Both records must match the active profile, roles, geometry and UTC instant. Switching between qualifying contacts uses the frozen response. A qualifying lunar square with a Taurus Sun in Whole Sign house 10 has one original symbolic reading. Other lunar contexts show the measurement alone. The fictional specimen still uses its single pinned Mars reading.

## Reproducible two-contact specimen

Synthetic birth on 1996-05-18 at 12:00 UTC at 0° latitude and 0° longitude. Fixed Sun 57.8182165884°, Taurus, Whole Sign house 10. Frozen sky on 2000-09-12 at 00:00 UTC.

| Moving body | Longitude | Shorter separation from natal Sun | Distance from square |
| --- | ---: | ---: | ---: |
| Mars | 146.8329476823° | 89.0147310939° | 0.9852689061° |
| Moon | 328.6892475311° | 89.1289690573° | 0.8710309427° |

Reference values were obtained directly from Astronomy Engine 2.1.19 outside the app. An hourly search used tropical geocentric ecliptic longitudes of date, `EclipticGeoMoon(instant).lon` for the Moon and `Ecliptic(GeoVector(body, instant, true)).elon` for the Sun and Mars. The search used the shorter arc and an inclusive one-degree window around 90°. For this same birth, 2000-01-01 12:00 UTC qualifies for Mars alone, January 10 at 04:00 UTC for Moon alone, and January 2 at 15:00 UTC for neither. These are independent calls to the same ephemeris.

**Editorial comparison.** For Mars the existing passage considers repairing a process other people depend on and teaching a colleague to carry the repair forward. For Moon the reader arrives to lead a familiar meeting and wants a quiet moment before everyone needs their attention. Its optional question is “What small comfort would help you feel present before the next thing people count on you for?” Each passage appears under Symbolic interpretation with its own full measurement citation.

Stop for Fox’s review at the two directed squares. The PR and Actions run identify the tested head and archive. Physical Safari remains untested. The review branch disables Git deployment.

---

# Living Sky · first personal interpretation

Vesica owns `review/living-sky-reflection` from merged #85, `96df7bc326d2bb9434a7b5adba5bde74cc36997d`, tree-identical to tested `ca80c11162c012e1bfee1c835470a2f23a61d5ed`. Early remote checkpoint `daba451d454b1c7cd3e10d2b432447c9b3b58646`. [Figment’s handoff](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8140990281).

The existing snapshot endpoint issues a versioned context and measurement citation only for a reviewed personal square. The Sky Lens first verifies the active chart and timestamp, then checks the citation and context before drawing the original symbolic passage and optional question from the two reviewed texts. Other known-time squares retain their geometry and a context-unavailable notice. Outside the square window and for uncertain birth times, #85’s limited views still apply.

## Editorial specimens

Both fictional births use 1996-05-18 at 12:00 UTC with the zone explicitly set to UTC. Both snapshots use 2000-01-01 at 12:00 UTC. At both places the fixed natal Sun is at 57.818217° in Taurus and moving Mars is at 327.963899°. Their shorter arc measures 89.854318°, with a 0.145682° orb. Motion phase remains indeterminate.

| Birth coordinates | Verified Whole Sign house | Excerpt from the personal lens |
| --- | --- | --- |
| 0° latitude, 0° longitude | 10 · Public responsibility | “Fixing it quietly might keep things running today, yet leave everyone dependent on you for the next repair. Showing one other person how the fix works could give that same impulse a more lasting use.” |
| 0° latitude, 180° longitude | 4 · Home and continuity | “Clearing a crowded table, for example, could make room to sit together again. Clearing away the objects someone associates with those evenings could also undo part of what made the table feel like home.” |

An independent fictional birth on 1997-05-18 at 12:00 UTC, 0°/0°, yields a Taurus Sun at 57.582571° in house 10. At the same sky instant the orb is 0.381328°. It qualifies with its own citation.

Review scope ends at these two contexts for the single directed contact. The PR carries exact-head CI and runnable archive. Physical iPad Safari and hosted preview parity remain untested. Git deployment is disabled for the review branch.
