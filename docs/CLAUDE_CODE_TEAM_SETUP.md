# Claude Code Team Setup — Echo Pop

This branch configures an eight-role, Producer-led development team. It changes project instructions and agent/skill configuration only; it does not change Echo Pop application code.

## Team structure

The main Claude Code session is the Lead Producer and the single coordination point. Seven specialist agents report into the Producer:

| Agent | Default model | Primary responsibility |
|---|---|---|
| Lead Producer | Sonnet | Coordinates work, synthesizes specialist findings, frames decisions |
| Game Designer | Sonnet | Product systems, modes, interaction, requirements and journeys |
| Audio Designer | Sonnet | Musical interactions, instruments, hardware/software and sound architecture |
| Project Manager | Sonnet | Roadmap, backlog, dependencies, milestones and decision traceability |
| Programmer | Sonnet | Code investigation, technical planning and approved implementation |
| Art Director | Sonnet | Visual identity, composition, pixel/CRT language and consistency |
| Animator | Sonnet | Motion language, timing, transitions and audiovisual synchronization |
| Tester / QA | Sonnet | Test plans, reproduction, regression and verification evidence |

The Producer assigns bounded tasks and owns the integrated outcome. Specialists may consult each other directly when a dependency requires it, but they do not independently launch competing workstreams. User approval remains the authority for significant product decisions and substantial implementation.

## Skills

The project provides these slash-command skills:

- `/project-orientation` — establish current product and implementation context.
- `/design-investigation` — cross-disciplinary research and recommendation.
- `/audio-research` — broad hardware, software, instrument and musical interaction research.
- `/visual-motion-review` — visual identity and animation review.
- `/implementation-review` — implementation scope, architecture, code review and regression risks.
- `/test-planning-verification` — test planning and evidence-based verification.
- `/producer-coordination` — Producer-led delegation and synthesis.
- `/echo-pop-team` — launch and coordinate a multi-agent investigation.

Agent frontmatter preloads the relevant skills. Broad research is the default for foundational exploration: existing examples are starting points, not limits.

## Model policy

Sonnet is the default for all eight roles, including the Lead Producer. This keeps routine coordination and specialist work on the more usage-efficient model. Escalate selectively to Opus for a specific difficult task—such as a high-consequence architecture review involving shared state, persistence, audio ownership, or multiple modes; unusually complex product synthesis; or a genuinely difficult research reconciliation. The Producer should make the escalation explicit and keep the rest of the team on Sonnet. Do not run every specialist on Opus or launch the full team by default. Haiku may be used later for bounded extraction or formatting, but is not a standing specialist model.

Model aliases are defaults, not guarantees of availability in every Claude Code account or release. If a model alias is unavailable, choose the closest supported equivalent and record the change rather than silently downgrading a critical review.

## Connections / plugins

Configure these connections in the local Claude Code environment; do not commit credentials, tokens, or personal authentication data.

| Connection | Priority | Agents | Access policy |
|---|---|---|---|
| GitHub MCP | Required | All roles | Read repository, branches, issues and pull requests; write only on an approved scoped task |
| Notion MCP | Required | All roles | Read canonical project record, audit and charters; write only for approved documentation/task updates, primarily Producer and PM |
| Web research | Required | Producer, Game Designer, Audio Designer, Art Director, Animator | WebSearch/WebFetch read-only research |
| Local browser / Playwright | High | Programmer, QA; Art Director/Animator when visual review needs it | Local app inspection and test execution |

GitHub and Notion MCP are connections, not skills. Skills describe the workflow; MCP supplies the external tools and data. This repository intentionally does not include an MCP server manifest or credentials because the correct server package, authentication method, and tool names depend on the user's local Claude Code setup.

All eight agents list three read-only Notion tools: `notion-fetch`, `notion-search` and `notion-get-comments`. Each is listed under two prefixes, `mcp__claude_ai_Notion__` (a claude.ai connector) and `mcp__Notion__` (a server named `Notion`), because the prefix depends on how Notion is connected. No Notion write tools are listed. This has not been tested in Claude Code Desktop: during the readiness check, have one specialist, not only the Producer, open the Development & Design Record.

After connecting GitHub and Notion, inspect the exact MCP tool names exposed by Claude Code. If a specialist's explicit `tools` allowlist prevents access, add only the required read tools to that agent. Add write-capable GitHub/Notion tools only where needed and only with the normal approval prompts intact. Do not broadly grant write tools to read-only specialists. The Producer should be able to read both sources; PM may need narrowly scoped write access for approved tracking updates. Never place access tokens in `CLAUDE.md`, agent files, `.mcp.json`, or commits.

## Permission policy

- Default permission mode: `default`; review tool prompts normally.
- Game Designer and Lead Producer: read-only repository tools plus web research. They recommend; they do not edit application code.
- Art Director, Animator, and Audio Designer: may use Bash/Edit/Write to make samples outside the repository, following the `make-samples` skill. Tool availability is not authorization: they do not edit application code, docs, or approved registers.
- Project Manager: read-only by default. Any approved task-tracker/documentation write should be explicit and traceable.
- Programmer: may use Bash/Edit/Write, but tool availability is not authorization. Must present a scoped plan and receive explicit approval before substantial or behavior-changing edits.
- Tester / QA: may use Bash for test execution and diagnostics; no application edits.
- No agent may merge, deploy, release, alter canonical product decisions, or change approved visual direction without explicit user approval.
- Do not weaken project-level permissions to make an agent workflow more convenient. Keep permission prompts enabled and inspect proposed diffs.

The existing agent `tools` frontmatter is an initial allowlist of built-in tools. MCP tools may need to be added by exact name after the servers are connected; do not guess names.

## Desktop installation

The complete ordered installation procedure, verification steps, copy-ready prompts, usage guidance and completion checklist are in the **Step-by-step desktop runbook** below.



---

## Step-by-step desktop runbook

Follow these steps in order. The first goal is to prove the team works with a small pilot, not to launch every specialist immediately.

### 1. Open the correct project

1. Open Claude Code Desktop.
2. Open the local checkout of `mazew888-hub/kids-sampler`.
3. Check out `setup/echo-pop-agent-team`.
4. Confirm the active branch is `setup/echo-pop-agent-team`, not `main`.
5. Review `CLAUDE.md`, `.claude/agents/`, `.claude/skills/`, `.claude/settings.json`, and this document.

Do not edit application code during setup.

### 2. Connect the project sources

Connect GitHub and Notion using the connection flow supported by your installed Claude Code version.

- GitHub: begin with read access. Use write access only for an approved, scoped task.
- Notion: connect the workspace containing the Echo Pop Development & Design Record, Multi-Agent Development Studio, Project Audit & Onboarding Brief, and agent charters.
- Web research: confirm the Producer and research specialists can use WebSearch and WebFetch.
- Local browser/testing: configure only when a task needs it; do not treat it as a prerequisite for the first read-only pilot.

Do not add tokens or credentials to repository files. MCP connections are local environment configuration; this repository intentionally does not prescribe server package names or authentication details.

### 3. Run the readiness check

Paste this into the main Claude Code session:

```text
Act as Lead Producer for Echo Pop.

Before starting any project work, verify the connected tools and project configuration.

1. Confirm the current repository and branch.
2. Confirm you can read CLAUDE.md and all eight agent definitions.
3. Confirm all eight project skills are available.
4. Confirm GitHub access and identify which read/write operations are available.
5. Confirm Notion access and whether you can read the canonical Echo Pop project pages.
6. Confirm web research tools are available to the appropriate roles.
7. Identify missing permissions, unavailable tools, or configuration conflicts.

Do not modify files, create tasks, or change project settings.

Return a concise readiness report. Separate verified capabilities from anything that still needs testing. Do not claim a connection works unless you actually tested it.
```

Resolve blockers before continuing. A connection being listed is not proof that the agents can use it.

### 4. Verify agents and skills

Run:

`/agents`

Confirm these eight roles appear:

- Lead Producer (the main session)
- Game Designer
- Audio Designer
- Project Manager
- Programmer
- Art Director
- Animator
- Tester / QA

Then confirm these eight skills are available:

- `/project-orientation`
- `/design-investigation`
- `/audio-research`
- `/visual-motion-review`
- `/implementation-review`
- `/test-planning-verification`
- `/producer-coordination`
- `/echo-pop-team`

If an agent or skill is missing, stop and fix the configuration before running the pilot.

### 5. Run the three-role pilot

Start with the Producer, Game Designer and Audio Designer. Paste:

```text
Act as Lead Producer. Run a small, read-only Echo Pop investigation with the Game Designer and Audio Designer.

The objective is to test the team's ability to:
- Read and understand the existing project context.
- Investigate a shared question from different disciplines.
- Exchange relevant findings and dependencies.
- Distinguish established decisions from proposals.
- Return one coherent, evidence-supported report.

Focus on Echo Pop's musical foundations and the relationship between its modes, Buddy sounds, instruments, and creative possibilities.

Do not edit application code, create tasks, or change canonical documentation.

Keep the investigation bounded. Use Sonnet by default and do not escalate to Opus unless a specific problem genuinely warrants it.

Return an integrated report and identify any problems with agent collaboration or source access.
```

Review whether the Producer coordinated the work, whether both specialists used the project sources, and whether the result is one integrated report rather than disconnected summaries. Fix collaboration or access problems before expanding the team.

### 6. Run the full read-only onboarding assessment

When the pilot succeeds, ask the Producer to coordinate all seven specialists:

```text
Act as Lead Producer. Coordinate a broad, read-only onboarding assessment of Echo Pop.

Assign distinct investigations to:
- Game Designer
- Audio Designer
- Project Manager
- Programmer
- Art Director
- Animator
- Tester / QA

Research beyond the current implementation and the examples already in the project where broader references could reveal better approaches. Existing examples are starting points, not limits.

Have specialists share material dependencies and disagreements with you.

Assess:
- Product direction and creative experience.
- Musical foundations, instruments, hardware and software.
- Mode relationships and shared creative state.
- Audio architecture and sound ownership.
- Visual identity and art direction.
- Motion language and audiovisual synchronization.
- Technical architecture and implementation gaps.
- Production risks and dependencies.
- Test coverage and unverified behavior.

Important constraints:
- Do not edit application code.
- Do not create implementation tasks from audit gaps alone.
- Do not treat recommendations as approved decisions.
- Preserve existing user decisions and identify conflicting documentation.
- Cite sources actually inspected.
- Keep all agents on Sonnet by default.
- Do not launch additional agents unless a genuine dependency requires them.

Return one integrated report containing:
1. Executive summary.
2. Established product direction.
3. Current implementation findings.
4. Research findings and references.
5. Specialist consensus and disagreements.
6. Critical gaps and risks.
7. Knock-on effects and dependencies.
8. Recommended priorities.
9. Decisions requiring user input.
10. Ordered next steps.
```

The output is an assessment, not authorization to implement every recommendation. Review the evidence, disagreements, priorities and decisions with the user before creating implementation work.

### 7. Establish the regular Producer-led workflow

Use this as the standing instruction in the main session:

```text
From this point forward, operate as Echo Pop's Lead Producer.

You are my primary point of contact and the team's coordination center.

For each new piece of work:
1. Establish the intended outcome.
2. Review relevant project decisions and existing implementation.
3. Select the smallest useful group of specialists.
4. Give each specialist a bounded assignment.
5. Encourage direct collaboration where disciplines overlap.
6. Consolidate findings and identify disagreements.
7. Explain important dependencies and knock-on effects.
8. Present recommendations and required decisions to me.
9. Wait for my approval before significant product changes or implementation.

Use Sonnet by default. Escalate individual tasks to Opus only when justified.

Keep research broad, documentation evidence-based, and progress substantial. Avoid unnecessary granular questions and do not repeatedly ask me to approve routine investigative steps.

Maintain a clear distinction between what is approved, what is observed in the implementation, what is proposed, and what remains unresolved.

Do not merge, deploy or release without my explicit approval.
```

### 8. Keep usage under control

Agent teams use more tokens than a single session. To keep usage sustainable:

- Use the Producer alone for simple questions and coordination.
- Use one or two specialists for focused tasks.
- Use the three-role pilot only for the initial collaboration test.
- Launch the full team for a substantial cross-disciplinary audit, not routine work.
- Keep Sonnet as the default for all roles.
- Escalate only the specific difficult task to Opus.
- Give each agent a bounded assignment and ask for one consolidated report.
- Avoid having multiple agents independently research the same question.

### 9. Setup completion checklist

- [ ] Correct repository and branch are open.
- [ ] Project instructions and configuration have been reviewed.
- [ ] GitHub read access is verified.
- [ ] Notion read access is verified.
- [ ] Web research access is verified for the appropriate roles.
- [ ] All eight agents are discoverable.
- [ ] All eight skills are discoverable.
- [ ] Three-role pilot succeeds.
- [ ] Full onboarding assessment is complete and read-only.
- [ ] Notion agent charters include all eight roles.
- [ ] No unapproved application changes, tasks, merges or releases occurred.

**First milestone:** a successful three-role pilot. Seeing the agents in the list is not enough; the Producer must demonstrate that it can coordinate them and synthesize their work.

### Known documentation follow-up

The Notion page previously titled **Echo Pop — Seven Agent Charters** must be renamed and updated to include the Animator as a distinct specialist. The repository configuration already contains eight agent definitions. Keep the Notion charter and repository configuration aligned.
