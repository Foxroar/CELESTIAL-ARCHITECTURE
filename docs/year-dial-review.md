# Birth year dial

Ten years surround a decade center, with previous/next decade buttons and direct decade jumps from 1900 to the current decade. Selection remains a standard button action, requires no text field or dragging, and preserves valid month/day choices. No automatic animation is introduced. Next is hidden while the year picker is expanded so its sticky position cannot cover year targets; it returns immediately after selection.

Checks: syntax, full unit suite, whitespace, and Chromium at 1280×900 and 390×844. Synthetic flow covers direct decade jump, ten choices, 1979 selection, changing to 1980 while preserving October 28, and advancement to Time. Actual Safari/iPad not tested. No interpretation, database, merge or production changes. Stacks on PR 47.
