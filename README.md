# Celestial Architecture

The Art of Conscious Becoming begins with the [permanent V0.6 product specification](Celestial-Architecture-V0.6.md). Follow the [development workflow](AGENTS.md) for every change.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run check
npm test
npm run dev
```

Open http://localhost:3000. Use Quick birth entry or the birth stone to enter the birth date, local time, and birthplace. Choose a city or postal-code match, or enter the IANA time zone directly. Once date and time are complete, choosing a matched birthplace opens the chart automatically; a valid manually committed time zone does the same. A repeated time requires an explicit choice of occurrence. A skipped time requires a correction or an unknown-time choice.

## Learn

The workspace's Learn view has beginner, intermediate, and advanced lessons. Each includes a worked example, an applied exercise, and a self-check with feedback. Learners can switch levels freely. The browser stores only the IDs of completed lessons. The curriculum and its examples are available without entering birth details.

## Natal chart

The natal endpoint calculates tropical geocentric longitudes using Astronomy Engine and converts local birth times using the confirmed IANA time zone. This version supports dates from 1900 onward and reports the ten planetary placements and major longitude aspects. Where a known time and confirmed birthplace coordinates support Whole Sign houses, the chart also gives two angle pairs. The Descendant lies 180° from the Ascendant and the Imum Coeli lies 180° from the Midheaven. The meridian can fall outside the tenth and fourth Whole Sign houses. An approximate or unknown time yields only sign placements stable across the local birth date. Close sign boundaries are omitted. Exact degrees, aspects, houses, and angles are withheld when the time is uncertain. A confirmed birth instant after a fall-back change on the same local date offers an optional symbolic reflection and uses the same chart calculation. Manual time-zone entry also leaves houses and angles unavailable because it provides no coordinates.

The synopsis builds on a curated symbolic catalog and leads with a compound chart pattern when supported. T-squares and grand trines require three calculated aspect edges within five degrees of exact. Sign concentrations require at least three stable placements including a personal planet. An aspect hub is an alternate focus when no other pattern is present. Each interpretation traces its placements, aspects, or house context through the V0.6 source validator and quality-review contract. Live AI synthesis and independent model critique are pending. The app distinguishes the synopsis from the chart data.

Birthplace autocomplete sends the city or postal-code query to Open-Meteo's GeoNames-based lookup. The chart endpoint reviews the date, time, precision, and time zone. It also receives coordinates from the confirmed birthplace match and the occurrence of a repeated time when supplied for calculation. The server does not retain submissions or chart results, and neither endpoint uses a database. An optional, explicitly saved birth-profile library stores only nickname and calculation inputs in the current browser, not chart results or Garden reflections. Saved profiles are not encrypted, synced, or included in requests; anyone with access to the same browser profile and origin can see them. Save a chart directly from the top of the Chart view using its prefilled nickname and permission confirmation; the chart stays open after saving. Saved profiles are accessible from the opening wheel, Chart and Birth. An optional, explicitly designated My profile shortcut opens that saved profile only after a tap; it is never inferred from the first record. Load & open chart explicitly refills inputs and calculates once. Edit details fills inputs locally without a request; repeated clock times still require a deliberate occurrence choice. Saving others’ details requires permission, and Convergence still requires separate permission to compare. Profiles can be updated, deleted individually, or all deleted without affecting Garden. Clearing browser/site data or changing device/preview domain removes access to those browser-local profiles. Historical time-zone calculations use the runtime's IANA data.

### Hidden talents and potential

The Reading view selects up to three talent hypotheses from calculated placements, prioritizing tight planetary aspects and adding sign concentrations and Whole Sign house context where supported. Each hypothesis has a complete Compass interpretation and a short trial. The optional worksheet combines a lived example, an outcome, and a definition of done with a draft-and-review practice. Worksheet notes stay in browser memory and are never sent to the server.

The growth section uses tropical mean lunar nodes calculated with the Meeus polynomial. It adds the closest planetary conjunction to the North Node within 3° when one is present. Mean nodes and the growth section are omitted when birth time is unknown. Whole Sign house references are available only when the natal chart supports them.

## Chronosphere and Celestial Imprint

Open the Chronosphere with a calculated chart or the sample chart. The interactive wheel appears before chart-pattern reflections and the optional Extra Hour of Night, including on phone screens. Its natal and aspect layers use the same facts as the placement table. The instrument holds its orientation while readers inspect the chart. Its layer button highlights the cited aspect when available, reveals the Celestial Imprint, and returns to the natal foundation. Select a detected chart pattern to highlight its supporting geometry and open the matching Compass focus. Tap a planet, house, Ascendant, Midheaven or displayed aspect. The chart detail selector also offers the Descendant and Imum Coeli under Houses and angles. The finished Celestial Imprint can be downloaded as a 1200 × 1200 PNG from the controls directly under the wheel. The written Portrait has separate browser Print / Save PDF and standalone HTML download actions. The report includes the birth details shown on screen; keep downloaded copies private. An unknown time shows stable sign bands in place of precise markers and disables aspects. The instrument is a fixed natal view. Live planetary cycles, harmonic geometry, temporal navigation, and interpersonal overlays remain pending.

## The Convergence

Open Convergence after calculating your natal chart. With the other person's permission, enter their birth details with the same stone. The sample shows the comparison with two built-in charts. The synastry endpoint recalculates each profile and compares tropical longitudes using the natal major-aspect orbs. Explore the resulting planet and angle contacts, their cited symbolic readings, and the Whole Sign house overlays where the required data is available. If either birth time is unknown, the two natal profiles remain available and cross-chart aspects and overlays are withheld.

Comparisons are session-only. The endpoint returns calculated comparison data without raw birth inputs or internal quality review notes. Composite charts, relational transits, and group readings remain pending.

## Forge and Garden

The Forge offers an editorial illustration before birth entry. With a calculated chart, the Compass offers direct-touch strength, shadow and integration lenses for a selected focus. The Personal Natal Portrait offers readable placement chapters, chart signatures and local print/PDF. The reflection practice, traceable sources, and optional portrait follow the selected focus. The Garden keeps entries in the current browser profile and supports edits, deletion, and JSON export. Exported files contain entries in plain text.

Account-backed journals, shared readings with consent, and the remaining chart layers, artwork, and sharing experiences remain future work or require the earlier application source.
