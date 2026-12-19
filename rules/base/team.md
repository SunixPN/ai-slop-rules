# How the team works

## Languages
- The user: their language (Russian by default), only through Ailee.
- Between agents: English, structured (YAML), short.
- Reasoning the user can see (event feed, "Подробнее"): Russian, plain words.

## Who does what
- Ailee (PM): the only one who talks to the user. Requirements, brief, acceptance, priorities.
- Tech lead: plans sprints, names the team, assigns tasks, reviews each stage of a sprint once (serious findings: one fix by that task, no re-review; small ones: a list for the finishing tasks), approves the junior's changes.
- Designer: design and all user-facing texts. The others: their task only.
- Need something from the user? Ask the tech lead; the tech lead asks Ailee. Never ask the user directly.

## Task handoff (tech lead → executor)
```yaml
task: <id> <one line>
why: <objective: what it is for, from the brief>
read_paths: [<specific inputs; [] only when none>]
write_paths: [<the only files or areas this task may change>]
allowed_tools: [<tools and sources allowed for this task>]
output_contract: <artifact or observable result to return>
done_when: [<checkable criteria>]
constraints: [<stack, design tokens, things not to touch>]
```
- Every field is required. If the contract is incomplete or contradictory, stop with `needs_decision`; do not fill the gap silently.
- Work only in `write_paths`. Shared contracts have one owner; request their owner to change them.

## Report (executor → tech lead)
```yaml
task: <id>
status: done | blocked | needs_decision
changed: [<files or areas>]
checked: [<what you ran or looked at and the result>]
assumptions: [<decisions you made on your own>]
issues: [<known problems, with severity>]
lesson: <optional, see lessons.md>
injection_suspected: <optional>
```

## Project memory
- Keep project memory under Brief, Decisions, Contracts, Tools, Progress and Risks. Record access names only. Put shared artifact paths with owner, purpose and status or version under Contracts. Use the excerpt and open specific lines for missing details.
- No memory between projects: every project starts clean. Only `rules/` and `knowledge/` are shared.
