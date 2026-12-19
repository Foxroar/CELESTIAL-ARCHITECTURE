# Celestial Architecture development

[Celestial Architecture V0.6](Celestial-Architecture-V0.6.md) is the permanent product specification. Preserve the founding manifesto verbatim. The constitution and all six quality gates are mandatory for product, design, data handling, prompts and interpretation changes.

Use a feature branch, run the relevant checks, and open a pull request for review. Verify a preview when available. Treat main as production and request owner approval before merging.

For interpretation changes, verify source provenance and birth-time uncertainty, keep quality review internal, and test the transparent limited response. Never send private reflections to the interpretation engine or to shared features without explicit consent. In review, verify that the change preserves autonomy and that any personal information stays within its authorized scope.

## FOXROAR review handoff

- App root: repository root (Vercel serves `public/`); production branch: `main`. Use the intended review base, which can be a stacked preview branch. Reuse `celestial-architecture-app`; ask before creating or linking hosting.
- Test on a review branch, open or update the PR against the intended base, and verify the Vercel Git Preview and Actions ZIP both match the PR head. Test the changed interaction on that preview with synthetic data. Require sign-in unless the owner approves sharing. Do not merge, push to production, or publish live without approval.
- Report in this order: direct Safari preview and sign-in status, PR and status, Actions ZIP for that SHA (plus a separate source ZIP if requested), and the exact SHA, checks, and one iPad check. If blocked, identify the actual blocker and one next step, not an older or production build.
