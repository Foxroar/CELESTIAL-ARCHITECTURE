# Celestial Architecture development

[Celestial Architecture V0.6](Celestial-Architecture-V0.6.md) is the permanent product specification. Preserve the founding manifesto verbatim. The constitution and all six quality gates are mandatory for product, design, data handling, prompts and interpretation changes.

Use a feature branch, run the relevant checks, and open a pull request for review. Verify a preview when available. Treat main as production and request owner approval before merging.

For interpretation changes, verify source provenance and birth-time uncertainty, keep quality review internal, and test the transparent limited response. Never send private reflections to the interpretation engine or to shared features without explicit consent. In review, verify that the change preserves autonomy and that any personal information stays within its authorized scope.


## FOXROAR standing workflow
- Active app: Foxroar/CELESTIAL-ARCHITECTURE; repository root with `public/` and `api/`; production base `main`; existing Vercel project `celestial-architecture-app`. Reuse; do not create/link/repoint hosting without Fox’s approval. Preserve app-specific safeguards.
- For authorized changes, test, push a review branch, open or update a GitHub PR to the intended base, and verify matching exact head SHA across Vercel Git Preview and Actions runnable ZIP. Test the changed interaction on the preview. No merge, production push, promotion, or live publication without Fox’s approval.
- Report (1) direct exact Safari preview and whether sign-in is required; Fox’s default for all app reviews is an exact no-sign-in link when the review is safe to share (sanitized demo, no private records), verified signed out with no scheduled expiry; keep production and sensitive builds protected; (2) actual GitHub PR link and status; (3) matching direct source ZIP attachment with tracked project/tests/workflows, separate runnable ZIP and Actions artifact when available; (4) full SHA, checks passed, one physical iPad action and untested checks. No secrets, dependencies, caches or personal birth records in archives. No dashboard/manual upload or merge needed to test. Do not substitute an older build or production URL.
