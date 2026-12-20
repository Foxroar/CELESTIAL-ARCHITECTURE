# Birth picker and wheel clarity

Year entry now uses an inline grid of twelve years with earlier/later controls, avoiding the native iPad select popover and editable date fields. A valid selected day survives year/month changes. An invalid date (including February 29 in a non-leap year) clears and requires a fresh day selection rather than silently changing the birth date. Next sits above the date and time controls; an incomplete date cannot advance.

The Chronosphere shows full zodiac names with larger glyphs, aligned along the ring. Alternating house arcs and numbered badges distinguish houses; a selected placement highlights its house. A visible status caption on the wheel displays the selected chart fact, including a placement's sign and known house, without automatic scrolling. All existing chart calculations and uncertainty handling remain unchanged.

Review uses synthetic data in Chromium at 1280×800 and 390×844. Verify year changes, leap-day invalidation, Next visibility and successful submission, then tap the sample Sun: its caption must read Sun in Capricorn · House 10 without changing scroll position. npm run check, npm test and git diff --check are required. Real iPad and Safari are not available for testing. No merge, production publish, Supabase changes or video-review claims. This PR stacks on birth-first-reveal (PR 44).
