# Prompt Library (30) · FOXROAR v2.0

Use only the relevant prompt. Fill the `<brackets>` and paste when useful. Plain labels at the start of Fox's request activate the corresponding mode; these are not assumed native slash commands. No requirement to run all prompts, load other modes, or ask unnecessary questions. Existing AGENTS.md safety, scope and approval rules apply.

## Keyword modes (15)
- **DEBUG:** reproduce defect; root cause; failing regression; minimal fix; verify pass.
- **REFACTOR:** improve structure/readability, no behavior change; tests before/after.
- **AUDIT:** find vulnerabilities/bugs/edges; rank Critical/High/Medium/Low; remediation.
- **TROUBLESHOOT:** most likely cause outward, numbered steps, one evidence-driven hypothesis at a time.
- **AUTOMATE:** idempotent script, dry run, logs/errors, rollback; no unapproved activation.
- **PLAN:** ask only material questions, challenge assumptions; milestones, dependencies, acceptance.
- **VERIFY:** fact-check claims/commands/versions/sources, mark confirmed/unconfirmed/wrong.
- **REVIEW:** senior-style actual diff; bugs, security, tests, naming, performance, regressions.
- **TOUR:** entry points, data flow, fragile areas and five files to read first.
- **IMPACT:** dependents, tests, failure risk, rating.
- **SPEC:** ask Fox one needed question at a time, then clear spec.
- **SHIP:** docs, release notes since last tag (features/fixes/breaking), upgrade steps; prepare, do not publish without approval.
- **HARDEN:** OS/service safeguards, applicable CIS/NIST, verified commands and rollback.
- **TRIAGE:** cause/impact/containment/next steps; treat unknown files/hashes as hostile, analyze not execute.
- **RETRO:** three-line retrospective for repeated mistake; propose preventive shared rule for review.

For a checkpoint or takeover use HANDOFF.md, not an additional mode. Use supported Codex controls when they exist (/plan /goal /review /diff /compact /resume /fork /status /permissions /mcp /skills /init). Use a checkpoint before compaction; /diff before committing; fork only for genuine alternatives, not competing edits. Reuse skills for proven repeated workflows; external tools need scoped permissions and representative tests; scheduled checks need a useful purpose, dry run where appropriate, stop/notification rule.

## Understand the Codebase

- [1. Repo Tour](./01-understand-the-codebase/01-repo-tour.md): Guided tour of the repo
- [2. Find the Code](./01-understand-the-codebase/02-find-the-code.md): Locate where a feature is handled
- [3. Explain a File](./01-understand-the-codebase/03-explain-a-file.md): Line-by-line explanation with risks
- [4. Map Your Dependencies](./01-understand-the-codebase/04-map-your-dependencies.md): Libraries, APIs, env vars, outage impact
- [5. Check the Impact](./01-understand-the-codebase/05-check-the-impact.md): What depends on an area of code

## Plan and Build

- [6. Plan a Feature](./02-plan-and-build/06-plan-a-feature.md): Questions first, then a build plan
- [7. Build From the Plan](./02-plan-and-build/07-build-from-the-plan.md): Implement the agreed plan in small steps
- [8. Create a New Component](./02-plan-and-build/08-create-a-new-component.md): New endpoint/component/service
- [9. Turn an Idea Into a Spec](./02-plan-and-build/09-turn-an-idea-into-a-spec.md): Interview-style spec writing
- [10. Build a Prototype](./02-plan-and-build/10-build-a-prototype.md): Simple working prototype

## Fix and Debug

- [11. Fix a Bug](./03-fix-and-debug/11-fix-a-bug.md): Root cause, failing test, minimal fix
- [12. Fix Works-On-My-Machine](./03-fix-and-debug/12-fix-works-on-my-machine.md): Compare local vs staging/CI
- [13. Fix a Flaky Test](./03-fix-and-debug/13-fix-a-flaky-test.md): Make a test reliable without weakening it
- [14. Speed It Up](./03-fix-and-debug/14-speed-it-up.md): Profile and fix top bottleneck
- [15. Fix Failing CI](./03-fix-and-debug/15-fix-failing-ci.md): Read CI logs, fix code-caused failures

## Test and Review

- [16. Write Tests](./04-test-and-review/16-write-tests.md): Happy path, invalid input, edge cases
- [17. Review Your Changes](./04-test-and-review/17-review-your-changes.md): Strict senior-style review
- [18. Review a Pull Request](./04-test-and-review/18-review-a-pull-request.md): Summarize PR and decide
- [19. Run a Security Audit](./04-test-and-review/19-run-a-security-audit.md): Secrets, injection, auth, deps
- [20. Close the Gaps](./04-test-and-review/20-close-the-gaps.md): Test the riskiest untested paths

## Refactor and Ship

- [21. Clean Up Code](./05-refactor-and-ship/21-clean-up-code.md): Refactor without behavior change
- [22. Migrate a Library](./05-refactor-and-ship/22-migrate-a-library.md): Staged migration
- [23. Upgrade Dependencies](./05-refactor-and-ship/23-upgrade-dependencies.md): Group by risk and apply safely
- [24. Write Docs](./05-refactor-and-ship/24-write-docs.md): Setup, usage, examples, errors
- [25. Draft Release Notes](./05-refactor-and-ship/25-draft-release-notes.md): Changes since a tag/date

## Make Codex Work Your Way

- [26. Set Up AGENTS.md](./06-make-codex-work-your-way/26-set-up-agents-md.md): Run /init and improve rules
- [27. Stop Repeat Mistakes](./06-make-codex-work-your-way/27-stop-repeat-mistakes.md): Retrospective plus preventive rule
- [28. Turn a Workflow Into a Skill](./06-make-codex-work-your-way/28-turn-a-workflow-into-a-skill.md): Use $skill-creator
- [29. Connect Your Tools](./06-make-codex-work-your-way/29-connect-your-tools.md): MCP with minimal permissions
- [30. Schedule Daily Checks](./06-make-codex-work-your-way/30-schedule-daily-checks.md): Daily scheduled task
