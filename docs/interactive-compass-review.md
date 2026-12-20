# Interactive Compass perspectives

Built from f408a17, the preview branch containing merged PR #39. Strengths, Shadow and Integration now select the corresponding emblem: an upward gold triangle, downward silver-violet triangle, or both interlocking triangles. The core is larger and surrounded by a finer dotted ring that settles to a new position on selection. There is no perpetual animation. The brass engraving and stone panel remain intact.

The center is a keyboard-operable button that cycles the same states. Each explicit state button exposes aria-pressed, a status sentence names the current perspective, and a separate Read button moves focus to its matching heading. Selection leaves the instrument visible and keeps the entire study open. Changing the reading focus retains the selected perspective and refreshes its section accent. Reduced-motion preferences disable transitions. The Integration button uses vector geometry instead of an emoji so its appearance stays consistent across platforms.

No interpretation, calculation, storage or Garden workflow changed. All earlier chart-direction and prose fixes remain in the base.

Validation passed npm run check, npm test, git diff --check and Chromium browser checks at 1024×1366 and 390×844. The browser verified all three settled triangle states, exclusive pressed state, keyboard center cycling, reading navigation, full visible prose, focus changes, reduced motion, no overflow/errors and Garden draft preservation. Illustration and calculated sample paths were tested. Screenshots were inspected. No real iPad or Safari was tested.

No merge, production publish or Supabase changes.
