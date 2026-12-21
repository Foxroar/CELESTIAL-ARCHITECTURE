# Continuous year dial

Turning the dial now advances its visible ten-year window year by year from the current decade back to 1900. Reversing direction returns toward the present. Small year spheres remain tappable; decade buttons and direct decade jumps still work. At either range boundary the dial stops advancing. The center displays the visible range rather than a potentially misleading decade label.

Checks: npm run check, npm test, git diff --check and Chromium drag tests at tablet and phone widths. Thirteen turns reach 1900; reverse turns reach the current decade. Selection of 1900 persists and no horizontal overflow or browser error appears. Real iPad/Safari touch behavior is untested. Stacks on PR 51; no merge, production publish or Supabase changes.
