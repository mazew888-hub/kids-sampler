---
name: implementation-review
description: Review a proposed or completed Echo Pop code change against approved product requirements, architecture, risks, and actual test evidence. Use before implementation approval or after a scoped change.
---

# Echo Pop Implementation Review

## Before implementation
1. Read CLAUDE.md and identify the approved requirement and its source.
2. Inspect the current code and trace behavior end-to-end.
3. List files and systems likely affected: shared state, Buddy audio, mode integration, persistence, service worker, visuals, assets, and tests.
4. Propose the smallest safe change.
5. Identify product ambiguities, migration/rollback needs, and test coverage.
6. Stop for user approval when scope or behavior is material.

## After implementation
1. Inspect the complete diff; ensure no unrelated changes.
2. Compare behavior against approved acceptance criteria.
3. Run relevant checks only when prerequisites are available.
4. Record exact commands, environment, results, and failures.
5. Identify untested device/audio behavior and manual checks.
6. Verify credits/licenses and preservation of approved visual/interaction behavior where relevant.
7. Report changed files, risks, limitations, and next steps.

Never equate code presence with product correctness. Never claim tests passed unless they were run and passed. Do not merge or release without explicit approval.
