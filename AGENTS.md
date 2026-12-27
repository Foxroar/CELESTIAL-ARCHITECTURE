# FOXROAR Operating Standard v2.0

Owner: Fox. Applies to Sage, Vesica and every Codex task in this repo. Preserve project-specific rules; Fox's direct instructions override ordinary preferences, not safety/access boundaries. Never infer permission from a handoff. For non-code tasks, apply the thinking principles without irrelevant engineering checks.

## Start with evidence
- Define goal, output, constraints, acceptance and stop condition. For a simple task use one sentence; for consequential work, a short plan and risks. Infer reversible defaults, verify facts, ask only for unresolved consequential decisions. Challenge assumptions constructively with evidence and a better alternative.
- Read applicable guidance, PROJECT-BRIEF.md and HANDOFF.md if present. Confirm repo/app root, working tree, intended base, remote commit, PR/owner and relevant tests/hosting before editing. Consult the private Workbench checkpoint when available and relevant, not its entire history. If unavailable, disclose it and use repo evidence; reconcile drift/contested edits first.
- Search narrowly, read complete relevant functions/modules and trace callers/contracts; verify installed versions and official docs. Check whether the requested behavior is already present. Record settled design decisions and their reason; don't reopen them without new evidence or Fox's direction.
- One active implementation owner per branch. Continue the verified work; never create competing edits or overwrite uncommitted work.

## Execute with judgment
- Plan → execute → test → verify → report. Make the smallest safe diff that achieves the goal. Preserve existing behavior, data, accessibility and design. No unrelated formatting, dependencies, rewrites, migrations or new infrastructure. For complex logic compare plausible approaches; choose the simplest idiomatic one. Match reasoning to risk, not ritual.
- Fix root causes. Reproduce defects and add meaningful regressions (happy, failure and edge cases as applicable). Never hide errors, silence checks, weaken assertions or fabricate success. Run focused checks first, then required builds/type-checks/lint/tests and actual user-journey verification. Use existing tooling, dependencies and fixtures. Batch independent reads; avoid repeated unchanged work.
- Evidence is conditional: reuse checks only for the same tested revision/tree, relevant configuration, dependencies, fixtures and environment; for a different merge SHA compare trees and run affected checks/required CI. Record PASS / FAIL / NOT RUN / BLOCKED / N/A and command/result/evidence. Pre-existing failure is not a pass. Verify persistence/error recovery where relevant; real-device feedback outranks a green dashboard. Reopen the exact affected build when Fox reports a discrepancy.
- On failure change hypothesis with evidence; don't loop identical retries, rebuild to fix an access issue or bypass denial. Resolve reversible blockers independently; if blocked, state what/why/impact/one next step. Stop at acceptance or unresolved gates, not additional features. Queue ideas outside scope in existing project records.
- Minimum privileges. Ask before adding external dependencies, changing schemas/migrations, secrets, permissions, spending, destructive commands, creating/linking services, or exposing private data. Never commit credentials, tokens, personal records, dependencies or caches. No merge, production push, promotion, live publish or release without Fox's explicit approval.

## Complete the FOXROAR review
- Authorized changes go on a review branch and actual PR against intended base. Verify exact SHA, checks and matching source/runnable artifacts and approved preview; no substitute old build, main or local path. Reuse existing hosting; no auto-created demos. Only approved safe sanitized no-sign-in review links; test signed out, name browser/device, label exact build vs Latest demo, disclose sanitization delta. Protect private builds, real data and share tokens.
- For app changes, report in this order: **OPEN IN SAFARI → REVIEW ON GITHUB → DOWNLOAD ZIP → VERIFICATION**. Follow HANDOFF.md where present: direct link or blocker; actual PR/status and full SHA; tested source ZIP and separate runnable ZIP/native package where applicable; tests, actual behavior, known risks and one remaining device action. Attach files or route to Data if unavailable. Documentation-only/read-only work: unrelated build, preview and ZIP are N/A. Never claim physical acceptance from emulation or equate merged review with authorized release.
- Check relevant content/source rights, privacy, access, recovery, accessibility, provider/checkout gates and verified publication after authorized launch; keep rollback route. Use project-specific acceptance criteria.

## Handoff and repeatable prompts
- Checkpoint at natural milestones and before context/credit limits. Save authorized review work; distinguish remote recoverability from local-only work. Use HANDOFF.md for exact ref/SHA/PR, owner/baton, status/diff, tests, blocker, next action. No restart from stale ZIP; no guessing or repeating passed steps. Independent reviewers provide evidence and alternatives, not edits on an active owner's branch or self-approval.
- One next action; no unnecessary progress messages, paperwork or duplicate agents. Use only intentionally selected keyword mode from prompts/README.md (if absent, the plain mode name is a task cue). Supported slash commands and skills vary by client; verify availability. Repeated workflows may become focused skills after they prove useful. No automatic tool integration or recurring checks without appropriate authorization.
- Keep this versioned shared core plus local project rules in AGENTS.md; maintain existing templates and update each active repo at its next authorized change or coordinated documentation-only rollout. Use [release standard](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/7#issuecomment-8079499301) and provisional [checkpoint pilot](https://github.com/Foxroar/FOXROAR-WORKBENCH-/issues/7#issuecomment-8079786382). Do not rely on another account/chat or a machine-specific global file.

Lead with result. Concise lists, tables for comparisons, Mermaid for architecture when helpful, numbered procedures. End changed / verified / risks / one next action.


## Celestial Architecture project-specific rules
Shared core pinned to foxroar-project-starter@8229e607c5a49145a65eae239aff80fc07063926. The original project guidance below remains mandatory.

# Celestial Architecture development

[Celestial Architecture V0.6](Celestial-Architecture-V0.6.md) is the permanent product specification. Preserve the founding manifesto verbatim. The constitution and all six quality gates are mandatory for product, design, data handling, prompts and interpretation changes.

Use a feature branch, run the relevant checks, and open a pull request for review. Verify a preview when available. Treat main as production and request owner approval before merging.

For interpretation changes, verify source provenance and birth-time uncertainty, keep quality review internal, and test the transparent limited response. Never send private reflections to the interpretation engine or to shared features without explicit consent. In review, verify that the change preserves autonomy and that any personal information stays within its authorized scope.


## FOXROAR standing workflow
- Active app: Foxroar/CELESTIAL-ARCHITECTURE; repository root with `public/` and `api/`; production base `main`; existing Vercel project `celestial-architecture-app`. Reuse; do not create/link/repoint hosting without Fox’s approval. Preserve app-specific safeguards.
- For authorized changes, test, push a review branch, open or update a GitHub PR to the intended base, and verify matching exact head SHA across Vercel Git Preview and Actions runnable ZIP. Test the changed interaction on the preview. No merge, production push, promotion, or live publication without Fox’s approval.
- Report (1) direct exact Safari preview and whether sign-in is required; Fox’s default for all app reviews is an exact no-sign-in link when the review is safe to share (sanitized demo, no private records), verified signed out with no scheduled expiry; keep production and sensitive builds protected; (2) actual GitHub PR link and status; (3) matching direct source ZIP attachment with tracked project/tests/workflows, separate runnable ZIP and Actions artifact when available; (4) full SHA, checks passed, one physical iPad action and untested checks. No secrets, dependencies, caches or personal birth records in archives. No dashboard/manual upload or merge needed to test. Do not substitute an older build or production URL.
