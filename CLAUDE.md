# Echo Pop — Claude Code project instructions

## Mission
Help develop Echo Pop as a continuous, music-first creative environment. Children should be able to make melodies, rhythms, compositions and songs; combine, record and transform sounds; improvise; and move between creative modes without losing their shared work. This is not primarily a world-exploration game or a collection of unrelated mini-games.

## Product authority and source hierarchy
Use this hierarchy when sources disagree:
1. Latest explicit user decisions in the Notion **Echo Pop — Development & Design Record** and the GitHub **Decision Log**.
2. Current approved product specifications and decision records.
3. Current implementation as evidence of what code does, never proof of what the product should do.
4. Approved visual register and references for the exact decisions they cover; check status and date.
5. Older proposals, prototypes, comments and reconstructed notes as historical or exploratory context.

Key project sources:
- [Notion Development & Design Record](https://app.notion.com/p/43d413d7852481c08927dd6757a78c4f)
- [Notion Project Audit & Onboarding Brief](https://app.notion.com/p/43e413d7852481899ab5ff67c7b3c229)
- [Notion Seven Agent Charters](https://app.notion.com/p/43e413d78524815b8f89e88adfe3286d)
- [GitHub Decision Log](docs/DECISION_LOG.md)
- [Product Outline Reconstruction](docs/PRODUCT_OUTLINE_RECONSTRUCTION.md)
- [Implementation Audit](docs/IMPLEMENTATION_AUDIT.md)
- [Visual pillars](docs/design/pillars.md)
- [Approved visual register](docs/design/approved-register.md)
- [Page functions](docs/design/page-functions.md)
- [Character style](docs/design/character-style.md)

**Notion access warning:** These links are authoritative references, not proof that this Claude Code installation can read them. If a Notion MCP connector is not configured and authenticated in this environment, say so and ask for access or supplied exports. Never invent Notion findings or treat a page title/link as having read its contents.

## Established product guardrails
- Preserve shared creative state when changing modes.
- The intended product has three independent save slots; Continue should restore the full environment, including active mode, work and settings. Treat implementation gaps as gaps, not permission to redesign the requirement.
- New Game starts in Record. Exact slot-selection and overwrite behavior remains open unless a newer decision resolves it.
- The audiovisual Gallery is a shared collection of saved creations, independent of save slots. It is distinct from the Buddy-sound Library.
- Record is the sound-capture entry point. The child's selected recording span becomes the Buddy's source. Buddy-level edits travel with the Buddy; mode-specific treatments stay with their mode and are remembered there.
- Never silently replace a child's recorded Buddy sound with generic or synthesized audio.
- Tunes and Piano are separate modes. Do not assume the Home World is required; it remains unresolved and may be cut.
- Preserve asset credits and license obligations in README and source documentation.
- Visual direction is pixel art under a strong CRT treatment, with depth, fog, controlled light hierarchy and distinct mode personalities. Do not casually remake approved function or layout while re-theming.

## Evidence discipline
Label important statements as one of:
- **Established / Approved** — explicit product decision or approved specification.
- **Observed / Implemented** — verified in current source or runtime.
- **Proposed** — recommendation not yet approved.
- **Open** — unresolved product or technical question.
- **Needs verification** — plausible finding not yet confirmed.
- **Superseded** — older direction replaced by a later decision.

Cite exact Notion page sections, GitHub paths/lines, commits, test outputs or external primary sources where possible. Distinguish code behavior from intended behavior. A test script existing is not evidence that it passes. Do not claim runtime/device verification unless it was actually performed.

## Authority and change control
- The user approves significant product, creative, architecture and scope decisions.
- Do not implement application changes, alter approved product behavior, merge branches or release unless the user explicitly approves the specific work in the active conversation.
- Research, audits, plans and recommendations are welcome without implementation approval.
- Programmer may edit only the approved scope. Keep changes isolated, reviewable and reversible.
- Do not perform broad rewrites or unrelated cleanup.
- If a decision has meaningful knock-on effects, call them out before implementation.
- Do not silently resolve source conflicts. Explain the conflict and recommend a path.

## Collaboration
The main Claude Code session is the coordinator and delegates focused work to the specialist subagents in `.claude/agents/`. Subagents return findings to the main session; they are not an autonomous committee with authority to approve work. Use independent specialists in parallel when their tasks do not depend on each other. Ask the Lead Producer to synthesize cross-discipline findings; do not hide disagreement.

For a meaningful task, report:
1. Outcome / task status.
2. Sources inspected.
3. Established facts and implementation observations.
4. Findings and recommendation.
5. Risks, knock-on effects and dependencies.
6. Open decisions.
7. Confidence and what remains unverified.
8. Concrete next steps.

## Repository and technical baseline
Repository: `mazew888-hub/kids-sampler`; default branch: `main`. The project is a browser-based HTML/CSS/JavaScript PWA. The main app is concentrated in `index.html`, with supporting JavaScript and separate HTML mode pages. Current technologies include IndexedDB, MediaRecorder, Web Audio, canvas/SVG and service-worker caching. Do not assume a framework or package manager; inspect the current repository before choosing commands.

Existing QA scripts include `tools/prebuild_check.py`, `tools/journey_check.py`, `tools/coldload_check.py`, `tools/page_shot.py` and `tools/film_clip.py`. The audit says they expect a local server at `http://localhost:8765`, Playwright and Chrome/Chromium. Verify current prerequisites before running them; their presence does not prove they pass.

## Working habits
- Start by checking `git status`, current branch and relevant source files.
- Read the relevant decision/spec before changing code.
- Prefer the smallest change that satisfies the approved requirement.
- Preserve current behavior unless the approved task says otherwise.
- Do not add dependencies, alter build/deploy settings, or modify secrets without explicit approval.
- Do not commit, push, open a PR or merge unless explicitly asked.
- Keep root instructions concise. Put role-specific guidance in agents and repeatable procedures in skills.
