# Review checkpoint · the two angle axes

Sage owns `review/angle-axes-learn` in Foxroar/CELESTIAL-ARCHITECTURE. [Data’s task card](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/4#issuecomment-8126498853) recommends Sol, medium reasoning, standard speed. Base `81ddb8ee21f1a8fd33452fb43c85206395c0c286` matches reviewed #77 exactly. All 143 baseline tests passed.

One Learn lesson connects each existing angle reading to its measured horizon or meridian pair, then returns to the same endpoint, perspective, scroll and control. The lesson stays available without personal evidence. The existing node lesson keeps its ID, progress and return path.

- `public/angle-learning.js` resolves both calculated endpoints, their reading citations and the derived endpoint’s parent. Chart, Compass and Portrait reuse that result. The original chart calculations and traditional reading producers continue to supply the facts and interpretation.
- `public/app.js` and `public/learning.js` reuse the lesson return state. `public/chronosphere.js` projects the selected pair on the existing wheel. The default wheel, hit targets and exported imprint retain their previous behavior.
- Check all four origins, true bearings and high-latitude house distinctions, withheld or stale evidence, touch/keyboard return and prior node/report coverage. Human review has a [swapped-axis specimen](docs/angle-axes-editorial-contrast.md).
- The PR records the exact tested head, CI and archive. Physical Safari remains an owner check. Stop at one review PR. Git deployment is disabled for this branch.
