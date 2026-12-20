# Time-zone fallback recovery

The screenshot shows a failed birthplace lookup and a partial manual zone inside Safari's native datalist. A nonempty manual value previously counted as complete. The replacement uses inline zone buttons and validates a full supported IANA identifier before sending a calculation request. Invalid entries show a message beside the field. Returning to birthplace search is explicitly labeled; no-match text asks users to check the town/postal code instead of substituting a nearby location. No birthplace is inferred or silently corrected.

Synthetic Chromium checks at 1280×800 and 390×844 cover known-time selectors (04:23 AM), a mocked empty lookup, invalid `v`, selecting America/New_York, successful calculation, chart selection without scrolling and date regressions. Syntax checks, the full unit suite and diff whitespace checks pass. Actual Safari/iPad behavior is not tested. No merge, production or Supabase changes. Stacks on PR 46.
