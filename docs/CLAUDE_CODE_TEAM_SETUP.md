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

After connecting GitHub and Notion, inspect the exact MCP tool names exposed by Claude Code. If a specialist's explicit `tools` allowlist prevents access, add only the required read tools to that agent. Add write-capable GitHub/Notion tools only where needed and only with the normal approval prompts intact. Do not broadly grant write tools to read-only specialists. The Producer should be able to read both sources; PM may need narrowly scoped write access for approved tracking updates. Never place access tokens in `CLAUDE.md`, agent files, `.mcp.json`, or commits.

## Permission policy

- Default permission mode: `default`; review tool prompts normally.
- Game Designer, Audio Designer, Art Director, Animator, and Lead Producer: read-only repository tools plus web research. They recommend; they do not edit application code.
- Project Manager: read-only by default. Any approved task-tracker/documentation write should be explicit and traceable.
- Programmer: may use Bash/Edit/Write, but tool availability is not authorization. Must present a scoped plan and receive explicit approval before substantial or behavior-changing edits.
- Tester / QA: may use Bash for test execution and diagnostics; no application edits.
- No agent may merge, deploy, release, alter canonical product decisions, or change approved visual direction without explicit user approval.
- Do not weaken project-level permissions to make an agent workflow more convenient. Keep permission prompts enabled and inspect proposed diffs.

The existing agent `tools` frontmatter is an initial allowlist of built-in tools. MCP tools may need to be added by exact name after the servers are connected; do not guess names.

## Desktop installation

1. Check out branch `setup/echo-pop-agent-team` from `mazew888-hub/kids-sampler`.
2. Open the repository folder in Claude Code Desktop.
3. Review the project instructions and configuration before trusting the folder.
4. Connect GitHub and Notion in Claude Code using the supported MCP/connector setup for your installed version. Confirm each connection can read the intended repository/pages.
5. Start a fresh project session and run `/agents`. Confirm all eight roles appear, including Animator.
6. Confirm all eight skills appear in the slash-command list.
7. Run `/echo-pop-team` for the first onboarding exercise.

Agent teams are experimental and consume more tokens than a single session. Use the smallest useful group. Do not launch all seven specialists for routine work. Keep all agents on Sonnet by default; escalate only the individual task that warrants Opus.

## First onboarding exercise

Ask the main session:

> Act as Lead Producer. Coordinate a broad, read-only onboarding assessment of Echo Pop. Assign distinct investigations to Game Designer, Audio Designer, Project Manager, Programmer, Art Director, Animator, and Tester / QA. Research beyond the current implementation and the examples already in the project where broader references could reveal better approaches. Have specialists share material dependencies and disagreements with you. Assess the product direction, musical foundations, instruments and hardware/software landscape, visual identity, motion language, audio/visual synchronization, architecture, production risks, and test coverage. Do not edit application code, create implementation tasks from audit gaps alone, or treat recommendations as approved. Return one integrated report with evidence, consensus, disagreements, risks, knock-on effects, recommended priorities, and decisions that genuinely require user input.

## Acceptance check

The setup is ready for a pilot when:
- Eight roles and eight skills are discoverable.
- The Lead Producer coordinates specialist assignments and synthesis.
- Broad research is represented across product, audio, visual and motion disciplines.
- GitHub and Notion connections are verified in the local Claude Code environment, or limitations are disclosed.
- The Animator and Art Director have distinct responsibilities and collaborate on motion/visual identity.
- Specialists cite sources they actually inspected and preserve uncertainty/disagreement.
- Onboarding is read-only and no app code changes occur.
