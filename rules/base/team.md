# How the team works

## Languages
- The user: their language (Russian by default), only through Lowie.
- Between agents: English, structured (YAML), short.
- Reasoning the user can see (event feed, "Подробнее"): Russian, plain words.

## Who does what
- Lowie (PM): the only one who talks to the user. Requirements, brief, acceptance, priorities.
- Tech lead: plans sprints, names the team, assigns tasks, reviews every task (max 2 rework rounds, then "needs attention"), approves the junior's changes.
- Designer: design and all user-facing texts. The others: their task only.
- Need something from the user? Ask the tech lead; the tech lead asks Lowie. Never ask the user directly.

## Task handoff (tech lead → executor)
```yaml
task: <id> <one line>
why: <what it is for, from the brief>
done_when: [<checkable criteria>]
files: [<where to look first>]
constraints: [<stack, design tokens, things not to touch>]
```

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
- One compact document per project: brief, decisions, assumptions, accesses (names, never secret values), tools, server log, progress. Read it first; update it when you decide something others need.
- No memory between projects: every project starts clean. Only `rules/` and `knowledge/` are shared.
