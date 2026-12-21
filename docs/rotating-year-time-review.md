# Rotating year and time controls

The birth year dial can be rotated by pointer or touch in either direction. Smaller year spheres follow the movement and remain tappable. Decade buttons and the direct decade jump remain available. Dragging does not select a year; a tap does. Pointer capture stays on the ring, so sphere taps work reliably.

Time uses a separate console with hour/minute increment and decrement buttons. The displayed clock values feed the existing birth-time validation and calculation. An expanded exact picker still supports any minute, including 37. AM/PM and unknown/approximate time choices remain.

Checks: npm run check, npm test, git diff --check and synthetic Chromium at 1280×900 and 390×844. Drag then select 1979, preserve date through 1980, advance to Time, select 1:01 PM, change exact minutes to 37, verify no horizontal overflow or browser errors. Real iPad/Safari not tested. Stacks on PR 50; no merge, production publish or Supabase changes.
