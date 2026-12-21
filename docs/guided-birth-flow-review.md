# Guided birth entry

Birth Details now opens with Date expanded. The year dial from PR 49 is retained. A summary keeps entered date/time/location visible as the user proceeds through one expanded step. AM/PM choices are larger with a clear selected state. Town/country search is primary; a labeled fallback exposes manual time zones.

Selecting a confirmed birthplace automatically calculates a personal chart when date/time are complete. A successful result shows the birth summary during the existing star transition and beside a new Edit birth details action on the chart. Editing preserves values. Manual entry and comparison retain their explicit submission actions. A selected lookup result exits manual mode so an old manual zone cannot override its timezone or coordinates. Server errors appear inside the active step. Existing repeated/skipped-time handling, approximate/unknown-time uncertainty, privacy and Garden storage remain unchanged.

Verification: syntax, full unit suite, git diff --check. Synthetic Chromium at 1280×900 and 390×844 tested known time, mocked location selection, automatic calculation, a simulated service failure with inline retry and preserved details, transition summary, chart editing and no horizontal overflow. Real iPad/Safari is not tested. Stacks on PR 49; no merge, production publish or Supabase changes.
