# Claude Code Team Setup — Echo Pop

This setup adds project-scoped Claude Code instructions, seven specialist roles, and repeatable skills. It does not change Echo Pop application code.

## Included
- Root `CLAUDE.md`: product baseline, source hierarchy, evidence labels, safety and approval boundaries.
- `.claude/agents/`: seven reusable role definitions.
- `.claude/skills/`: project orientation, design investigation, implementation review, and team orchestration.
- `.claude/settings.json`: enables Claude Code's experimental agent-team capability for this project.

## Install on the desktop

1. Check out branch `setup/echo-pop-agent-team` from `mazew888-hub/kids-sampler`.
2. Open the repository folder in Claude Code on your computer.
3. Trust the project only after reviewing the configuration and confirming this is the intended repository.
4. Start a new Claude Code session in the repository.
5. Run `/agents` and confirm the seven project agents are listed.
6. Confirm the skills are available: `/project-orientation`, `/design-investigation`, `/implementation-review`, and `/echo-pop-team`.
7. Run `/echo-pop-team` and ask it to perform the first onboarding exercise. The main session should act as Lead Producer and launch the six specialist teammates for independent, read-only assessment.

If Claude Code does not recognize the new agent files, restart the project session and run `/agents` again. If the desktop interface does not expose agent-team controls, open the same local repository in Claude Code's terminal interface and repeat the team launch there.

## Important behavior
- Agent teams are an experimental Claude Code feature and are disabled by default outside this project configuration. This project opts in through `.claude/settings.json`.
- Agent teams use more tokens than a single session. Do not launch all seven roles for routine tasks. Use the smallest team that covers the work.
- The Lead Producer is the main Claude Code session. The seven reusable definitions include a Lead Producer role for focused coordination tasks, but the normal team lead should not spawn a second producer unless needed.
- Teammates can communicate directly, but their agreement is not user approval.
- The Programmer has editing tools available, but tool access is not authorization. Application edits still require an explicitly approved, scoped task. Keep the session in its normal permission mode and review prompts.
- No hooks, automatic commits, automatic merges, deployments, or release actions are configured.

## Notion access
The instructions link to canonical Notion pages, but this repository does not configure Notion credentials or an MCP server. If Claude Code cannot access those pages through an already configured Notion connection, the agents must disclose that limitation. Connect Notion through Claude Code's supported MCP setup before relying on live Notion retrieval; never copy access tokens into this repository.

## First onboarding prompt
After the team skill is available, use:

> Run the Echo Pop onboarding exercise from the `echo-pop-team` skill. Act as Lead Producer in this session. Spawn the six specialist teammates using their project agent definitions: Game Designer, Audio Designer, Project Manager, Programmer, Art Director, and Tester / QA. Have them independently assess the current product and implementation, communicate material cross-discipline findings, and return evidence-based recommendations. This is read-only research: do not edit application code, create implementation tasks, or treat audit gaps as approved work. Consolidate consensus, disagreements, risks, knock-on effects, and the highest-impact recommended next steps.

## Acceptance check
The setup is ready for a pilot when:
- The seven agents and four skills are discoverable.
- The six-specialist onboarding team can be launched.
- Each specialist reports from its discipline and cites the sources it actually inspected.
- The Lead Producer preserves disagreements and distinguishes approved decisions from proposals.
- No application code is changed during onboarding.
- Any unavailable Notion context is clearly disclosed.
