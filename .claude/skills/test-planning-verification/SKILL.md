---
name: test-planning-verification
description: Create and execute evidence-based Echo Pop test plans covering user journeys, audio behavior, shared state, persistence, visuals, and device compatibility.
---

# Echo Pop Test Planning & Verification

Derive tests from approved requirements and explicit acceptance criteria. Do not convert implementation behavior or audit gaps into requirements.

For each test, record:
- Requirement/source and risk addressed.
- Environment, device/browser, build/branch, and prerequisites.
- Exact setup and reproducible steps.
- Expected and actual result.
- Evidence (logs, screenshots, recordings, traces) where appropriate.
- Status: Pass, Fail, Blocked, or Not tested.

Cover relevant paths across recording and trimming, Buddy source consistency, transformations, mode switching, audio lifecycle, save/restore, Library versus audiovisual Gallery, Jam, visual feedback, synchronization, offline/cold-load, responsiveness, and performance.

Use existing repository QA scripts only after verifying prerequisites. Distinguish automated results from manual checks. Never claim tests passed unless run. Identify coverage gaps and real-device checks. AI inspection cannot substitute for observing children using the experience.