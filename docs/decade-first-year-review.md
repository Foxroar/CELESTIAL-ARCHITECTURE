# Decade-first birth year

The recording shows the visible range moving only two years after repeated turning. The picker now opens with all decades from 1900 through the present directly visible. Tap a decade, then tap a year on the dial. The dial remains movable for nearby adjustments, and the previous/next decade controls remain. Reopening the picker returns to the quick decade choice.

Checks: npm run check, npm test, git diff --check and synthetic Chromium at 1280×900 and 390×844. The first-open grid reaches 1900 in two taps, then selects 1979 and completes October 28; mobile has no horizontal overflow. No real iPad/Safari test. Stacks on PR 52; no merge, production publish or Supabase changes.
