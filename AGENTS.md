# Agent Guidelines – Portfolio v3.0

## Role Separation: Author ≠ Reviewer
Every code change goes through **two independent stages executed by separate subagents**:

1. **Author (Claude)** – a subagent running on Claude (Antigravity, `model="inherit"` when the main agent runs on Claude) writes code for a single, narrowly scoped task from `task.md`.
2. **Reviewer (Google / Gemini)** – a separate subagent running on Google (`model="pro"`) performs the review and **applies fixes directly**. It does not see the author's reasoning—only the diff, task, and acceptance criteria.

Rules:
- The author never reviews their own code, and the reviewer does not implement new features beyond review fixes.
- The main agent (orchestrator) coordinates the work and does not write feature code directly. It merges results and updates `task.md`.
- Loop: Author → Reviewer (review + fix) → Orchestrator verifies (build, tests, Lighthouse/axe). If anything fails, the task goes back to the author (max 2 rounds, then escalate to the user).
- The reviewer returns a report: `APPROVED` / `FIXED` (list of fixes) / `REJECTED` (reason).

## Git Workflow (Mandatory for Every Subagent)
- **One task = one branch = one PR.** Branches originate from the latest `master`. Naming convention: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, `test/<slug>`, `ci/<slug>`, `refactor/<slug>`, `perf/<slug>`, `style/<slug>`.
- Subagents working in parallel use a separate workspace (`workspace="share"` or `"branch"`) to avoid overwriting each other's files.
- **Conventional Commits in English**: `feat: add pipeline scroll rail`, `fix(a11y): restore focus ring on nav`, `chore(deps): bump gsap`. Small, logical commits, imperative mood, no trailing period.
- The author pushes the branch to GitHub (`origin`) and opens a PR via `gh pr create`. PR description: link to the task in `task.md`, summary of what was done, how to test, and screenshot/GIF for visual changes.
- The reviewer (Google) inspects the PR diff, **commits fixes directly on the same branch** (`fix(review): ...`), and posts the `APPROVED` / `FIXED` / `REJECTED` report as a PR comment.
- The orchestrator waits for green CI (build, lint, E2E tests, axe, Lighthouse), then performs **squash and merge to `master`** (`gh pr merge --squash --delete-branch`). The squash commit title must also follow Conventional Commits.
- Prohibitions: no force-push to `master`, no direct commits to `master`, no committing secrets or `.env` files.
- **All code, comments, identifiers, documentation, commits, and PRs are written in English.** Website content is bilingual (PL and EN via i18n), and communication with the user is in Polish.

## Reviewer Checklist
- Mobile-first RWD: great appearance on mobile portrait (360–430 px), landscape, tablet, and desktop; no horizontal overflow (`overflow-x`), touch targets ≥ 44×44 px, readable typography (`clamp()`), smooth touch animations and carousels.
- Accessibility: WCAG 2.2 AA, semantics, keyboard navigation, focus states, contrast, `alt` text, ARIA.
- Animations: `transform`/`opacity` only, respecting `prefers-reduced-motion` and the "disable animations" toggle.
- Performance: no layout thrashing, lazy-loading, AVIF/WebP images.
- SEO: meta tags, Open Graph, JSON-LD, hreflang.
- i18n: every string translated in PL and EN, nothing hardcoded.
- Content accuracy against `knowledge.md`: academic title **inż.** (PL) / **B.Eng.** (EN), NOT M.Eng; Master's degree is currently in progress.

## General
- Do not start writing code until the user explicitly confirms ("zaczynamy pisać").
- New ideas and scope changes must be approved by the user in `ideas.md`.
- Communicate with the user in Polish.
