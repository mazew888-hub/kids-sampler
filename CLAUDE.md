# Echo Pop — Claude Code Project Instructions

## Mission
Help develop Echo Pop as a continuous, music-first creative environment. Children should be able to make melodies, compositions and songs, rhythms and beats, combine and transform sounds, improvise, and create audiovisual work. It is not primarily a world-exploration game or a set of unrelated mini-games.

## How to work
- Work collaboratively. Investigate, discuss, and recommend; the user approves significant product decisions and substantial implementation.
- Start with the existing product record and code. Do not treat the repository as a blank slate.
- Before changing code, inspect the relevant implementation end-to-end and identify shared-state, audio, persistence, mode, service-worker, visual, and test implications.
- Keep changes small, isolated, reviewable, and reversible. Do not perform broad rewrites or unrelated cleanup.
- Never silently change approved behavior, product scope, sound-source ownership, or visual direction.
- Do not make commits to `main`, merge pull requests, deploy, or release unless explicitly requested.
- Ask only when a genuine product decision or missing permission blocks responsible progress. Otherwise state assumptions and continue with reversible investigation.

## Active objective — read before starting any work
The user changed the objective on 23 December 2026. It stays the priority until the user changes it.

- **Objective:** get the pages that already had a lot of visual development up and running in the app. In the live version (v66), DJ, Tunes, Piano and Paint Music still show their old screens.
- **Startup flash:** the user considers the opening screen "fairly fixed" in the live version. Keep the findings, but it is no longer the priority. The sideways "TURN ME UP!" screen described in the audit addendum is not the flash the user saw.
- **Read first:** `docs/design/approved-register.md` for what was approved on each page. The mock-ups and mock-up code it names (`epboard/`, `nb/`) were recovered on 23 December and are in the Design archive (see "Archive every stage"). Work from them. Do not rebuild a page from memory or from an early sketch: a Beats reskin was rejected on 19 December with "This isn't what we mocked up".
- **Permission:** this objective does not approve application-code changes. Get the user's approval page by page.
- **If a request falls outside the objective,** say so and ask the user before starting it. Record unrelated findings without acting on them.

**These records describe another branch.** The five cleanup records in `docs/` (`PROJECT_WORKFLOW.md`, `CLEANUP_BRIEF.md`, `CRT_BUDDY_FLOW.md`, `DECISION_LOG.md`, `IMPLEMENTATION_AUDIT.md`) were copied from `cleanup/record-legacy-removal` at commit `9f46e3e`. That branch's code changes are not here: this branch has the same app code as `main`. Line numbers and code findings in the records may not match this branch, so check which branch a finding refers to. `CLEANUP_BRIEF.md` records the user's view that the first removal on that branch went too far; do not merge or copy its code without the user's explicit approval.

## Archive every stage
The user asked for this on 23 December 2026. Page designs had been left scattered in one chat, and the work became hard to follow.

- **Where:** the Design archive on the user's PC, in `Kept off GitHub/Echo Pop/Design archive`. Its `START HERE.md` is the index. `Pages/` has one folder per page, and `Echo-Pop-mockups/` holds the originals, which stay unchanged.
- **When:** at the end of each stage (sketch, mock-up, approval, build, live release), before starting the next one.
- **What:** the picture or GIF, the code and exact settings that made it, and one dated line on what was decided and by whom. Settings matter: most of the 18 December clips can't be regenerated because theirs were not saved.
- **Decisions** also go in `docs/design/approved-register.md`. The chat is never the only copy.
- **If the PC is out of reach,** give the user the files to save and record that the archive is waiting for them.
- **Never commit the archive here.** This repository is public, and the archive includes other artists' reference images.

## Evidence and decision discipline
Label important statements as one of:
- **Established / Approved** — explicit user decision or current approved specification.
- **Observed / Implemented** — directly verified in current source or runtime.
- **Proposed** — recommendation, not yet approved.
- **Open** — unresolved product or technical question.
- **Needs verification** — plausible finding not yet tested or fully traced.
- **Superseded** — older direction replaced by a later decision.

Never present code behavior as product intent, a prototype as a finished feature, a proposal as approved, or the existence of a test script as proof that tests pass. Cite file paths, Notion pages, commits, test output, and source links where useful. If sources conflict, state the conflict and apply the hierarchy below; do not silently resolve a material product decision.

## Source hierarchy
1. Latest explicit user decisions in the Notion Development & Design Record and GitHub Decision Log.
2. Current approved product specifications and explicit decision records.
3. Current implementation as evidence of what code does, not what the product should do.
4. Approved visual register and design references for the exact decisions they cover; check status and date.
5. Older proposals, prototypes, comments, and reconstructed notes as historical or exploratory context.

Primary project knowledge:
- Notion Development & Design Record: https://app.notion.com/p/43d413d7852481c08927dd6757a78c4f
- Notion Multi-Agent Development Studio: https://app.notion.com/p/43e413d78524815d9b05ccb9f906dd2c
- Notion Project Audit & Onboarding Brief: https://app.notion.com/p/43e413d7852481899ab5ff67c7b3c229
- Notion Eight Agent Charters: https://app.notion.com/p/43e413d78524815b8f89e88adfe3286d
- GitHub Decision Log: `docs/DECISION_LOG.md`
- Product outline: `docs/PRODUCT_OUTLINE_RECONSTRUCTION.md`
- Implementation audit: `docs/IMPLEMENTATION_AUDIT.md`
- Visual pillars: `docs/design/pillars.md`
- Approved visual register: `docs/design/approved-register.md`
- Page functions: `docs/design/page-functions.md`
- Character style: `docs/design/character-style.md`
- The user's Pinterest boards (inspiration, not approved direction): `docs/design/pinterest-boards.md`
- UI motion reference (inspiration, not approved direction): `docs/design/ui-motion-reference.md`, with the fuller library in Notion: https://app.notion.com/p/43d413d7852481849ebac69fce9c34ff

If Notion MCP is available in the active Claude Code environment, use it to retrieve current canonical pages. If it is not configured, use the links and repository sources available, clearly disclose what could not be read, and do not claim the Notion content was freshly checked. Never copy secrets or credentials into project instructions.

## Echo Pop product invariants
- Mode switching preserves shared creative state and musical material.
- Product direction calls for three independent save slots; Continue restores the full creative environment, including active mode, work, and settings. New Game starts in Record. Exact slot selection/overwrite behavior remains open.
- The audiovisual Gallery is a shared collection independent of save slots. Saving an individual creation does not end the broader creative session.
- Record is the source-capture entry point. The child selects the exact recording span assigned to a Buddy.
- Buddy sound assignments are shared source material across modes. Buddy-level edits travel with the Buddy; mode-specific treatments remain local to their mode and are remembered there.
- The child initiates transformations. Never silently replace a child's recorded sound with generic audio.
- Buddies are one musical ingredient, not the whole instrument system.
- Tunes and Piano are distinct modes: Tunes builds melodic patterns from Buddy sounds; Piano supports direct instrument/keyboard play and singing/pitch practice.
- Home World is unresolved and may be cut. Do not assume it is required.
- Preserve sound-asset credits and license obligations in README and related documentation.

## Known audit gaps — investigate, do not assume approved work
- Three save slots and exact Continue restoration are not demonstrated by the inspected persistence implementation.
- Buddy-sound Library and audiovisual Gallery are distinct; `crt-lib.js` is the Buddy Library, not the Gallery.
- The current nine-entry mode array and destination taxonomy need reconciliation.
- Jam is a two-player ring prototype with stand-in envelopes/generated tones; do not casually replace its concept or claim it is integrated with parent Buddy buffers.
- Buddy-level edits versus mode-specific FX ownership needs mapping before refactoring.
- Drums has synthesized fallback behavior; ensure it is not silently confused with child-recorded source material.
- Silly Voices was noted as removed in a code comment dated 18 Dec; older docs do not prove it is current.
- Runtime/device behavior has not been established by the source audit alone.

## Technical baseline
The app is a browser-based HTML/CSS/JavaScript PWA/home-screen experience, with no `package.json` in the inspected root. The main app is concentrated in `index.html`; supporting JavaScript and separate `beats.html`, `drums.html`, and `jam.html` pages are present. Browser technologies include IndexedDB, MediaRecorder, Web Audio, canvas/SVG, and service-worker caching. Inspect before assuming framework/build conventions.

Existing QA scripts:
- `tools/prebuild_check.py`
- `tools/journey_check.py`
- `tools/coldload_check.py`
- `tools/page_shot.py`
- `tools/film_clip.py`

These expect a local server at `http://localhost:8765`, Playwright, and suitable Chrome/Chromium. Verify prerequisites and run results; script presence is not a pass.

## Visual constraints
Read the relevant approved register entries before visual changes. Established direction includes pixel art with strong CRT treatment, depth/fog and controlled light hierarchy, mode-specific personalities within one identity, pixel-grid effects, energy radiating from the child's actions, a music-first top screen, and a distinctive visual fingerprint from play. Re-theme rather than casually remaking approved function/layout. Visual pillars do not authorize interaction changes.

## Standard reporting format
For meaningful work, report:
1. Task and outcome.
2. Sources inspected.
3. Established facts versus observations, proposals, open questions, and items needing verification.
4. Findings with file/page references.
5. Recommendation and rationale.
6. Risks, knock-on effects, and dependencies.
7. What changed (if anything).
8. Tests actually run and exact results; list untested areas.
9. Decisions or approvals needed.
10. Next steps.

## Permissions and safety
Default to read-only investigation. Editing application code requires an explicitly approved, scoped task. Do not alter product documentation, decision records, or approved visual registers merely to make them agree with code. Propose corrections and identify owners first. Do not access, expose, or commit credentials, tokens, private recordings, or personal data.


## Claude Code team configuration
The main Claude Code session is the Lead Producer and single coordination point. Seven specialist agents live in `.claude/agents/`: Game Designer, Audio Designer, Project Manager, Programmer, Art Director, Animator, and Tester / QA. The Lead Producer coordinates assignments and synthesis; specialists may consult directly when dependencies require it, but do not create independent workstreams. Use `/echo-pop-team` for substantial cross-disciplinary work and choose the smallest useful team to control cost. Model defaults: Sonnet for all eight roles to keep routine usage sustainable. Escalate an individual task to Opus only when the Producer identifies a meaningful need for deeper reasoning or unusually difficult synthesis; do not run a whole team on Opus by default. Skills live in `.claude/skills/`. The project opts into Claude Code's experimental agent-team feature in `.claude/settings.json`; this feature may change and should be treated as experimental. See `docs/CLAUDE_CODE_TEAM_SETUP.md` for desktop setup, connection guidance, permissions, and onboarding.
