# Birth-first opening and natal reveal

Default and entrance routes now open Birth Details. The sample-chart sphere sits below the form, retaining the sample action. Its static illustration uses the calculated 2000-01-01 12:00 UTC Greenwich sample positions; opening it calculates the existing sample independently of personal entries.

Birth year is a select covering 1900 through the current year. Month/day controls remain buttons. There is no editable text field in the calendar to summon a software keyboard. Actual iPad Safari keyboard behavior remains untested.

After successful personal calculation the chart frame fades into the original sacred-geometry star and then the calculated natal chart over 1.5 seconds. The actual chart and its interactions remain the same. Sample results skip the reveal, and reduced-motion preferences show the chart directly. Calculation errors and ambiguous-time handling remain before successful rendering.

Checks: npm run check, npm test and git diff --check passed. Synthetic Chromium flows at 1024×1366 and 390×844 verified the default route, sample sphere below form, select-based date entry, successful natal reveal, sample bypass and no horizontal overflow or browser errors. No real iPad or Safari test. No merge, production publish or Supabase changes. Stacks on feat/interactive-compass.
