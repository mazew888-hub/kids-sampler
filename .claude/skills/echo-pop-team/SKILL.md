---
name: echo-pop-team
description: Start and coordinate an Echo Pop multi-disciplinary agent team for substantial investigations, planning, or approved implementation. Use when work benefits from direct specialist collaboration rather than one focused subagent.
---

# Echo Pop Agent Team

The main Claude Code session is the Lead Producer / team lead by default. It is the single coordination point: it coordinates the work, assigns bounded tasks, synthesizes findings, and presents decisions to the user. Specialists may consult one another directly when dependencies require it, but do not launch competing workstreams. Do not spawn a separate Lead Producer teammate unless the user specifically requests a second production perspective.

## Team operating model
- Use Claude Code agent teams for work that benefits from direct specialist communication. Agent teams are experimental and consume significantly more tokens than a single session.
- Do not spawn all eight roles automatically for routine work. Choose the smallest team that covers the problem; bring in additional specialists when findings create a dependency.
- For a broad project orientation or cross-disciplinary assessment, it is appropriate to launch the seven specialist roles alongside the main Lead Producer: Game Designer, Audio Designer, Project Manager, Programmer, Art Director, Animator, and Tester / QA.
- Give every teammate a distinct question, bounded scope, expected evidence, and deliverable. Ask specialists to message each other when findings affect their areas.
- Have specialists investigate first. Do not authorize code changes during research/orientation.
- Keep product approval with the user. Agent agreement is not user approval.
- If Claude Code starts ordinary subagents rather than an agent team, explicitly retry with a request to create an agent team and verify the team/task/messaging behavior. Do not claim direct teammate collaboration if it did not occur.

## First onboarding exercise
When asked to run the initial onboarding assessment:
1. Spawn the seven specialist roles using their project subagent definitions:
   - game-designer
   - audio-designer
   - project-manager
   - programmer
   - art-director
   - animator
   - tester-qa
2. Ask each to inspect its assigned canonical sources and relevant current implementation. Do not ask them to edit files.
3. Ask the Game Designer to assess product/mode/state architecture; Audio Designer to assess musical systems, sound ownership, and foundations research; Project Manager to assess work sequencing and traceability; Programmer to assess architecture and technical gaps; Art Director to assess visual identity and approved-reference coverage; Animator to assess motion language and audiovisual synchronization; Tester / QA to assess testability and unverified behavior.
4. Ask specialists to share material cross-discipline findings directly with the relevant teammates and the lead.
5. The lead consolidates one report: consensus, disagreements, evidence, highest-impact issues, knock-on effects, and recommended next phase.
6. Keep all recommendations Proposed until the user approves them. Do not create implementation tasks from audit gaps alone.

## Samples
The Art Director, Animator and Audio Designer can make samples outside the repository, using the `make-samples` skill. The Producer checks each one, shows it to the user before describing it, and saves it in the Design archive. A specialist may not be able to reach the user's PC, so give it the archive files it needs. Never pass a sample on as approved.

## Implementation workflow
For approved work, create a bounded task for the Programmer and have Game Designer/Audio Designer/Art Director clarify requirements as relevant. Ask Tester / QA to define acceptance criteria before implementation and independently review the resulting diff and test evidence. The Project Manager records status only after evidence is available.

## Stop conditions
Stop and ask the user when a material product decision is unresolved, the work would alter an approved interaction or source-ownership rule, required Notion/source access is missing and materially affects the result, or the proposed scope exceeds the approval given.
