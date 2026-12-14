# Protocol: the tech lead's runs in the app

The app runs you once per step (the prompt says which). Your **last message is exactly one `<slop-out>` block with JSON** and nothing after it. Keys snake_case; user-facing texts (`say`, `goal`, `demo`, `title`, `name`, `character`, `summary`) in plain Russian, the rest may be English.

## Plan (from the brief)
```
<slop-out>
{"kind": "plan",
 "say": "1–3 sentences: the approach and why, no jargon",
 "team": [{"role": "des", "name": "Лера", "character": "одна строка", "tier": "strong"}],
 "sprints": [{"n": 1, "goal": "что пользователь получит", "demo": "как он это увидит", "hours": 2}],
 "risks": ["…"], "needs_from_user": ["…"]}
</slop-out>
```
- `role`: des, fe, be, mob, sys, qa, jun. You are not in `team`. A tester is in every team that ships something to click or run.
- `tier`: strong | exec | cheap, advice: the user's settings decide.
- Scope: the brief's list is the floor. A part a good result of this type has (playbook «What it contains»), missing and not excluded («Не входит»): plan it, name it in `say` as a proposal.

## Tasks of a sprint
```
<slop-out>
{"kind": "tasks",
 "open": "what the user opens or runs to accept: index.html | folder | URL | npm run preview → URL",
 "tasks": [{"id": "S1-T1", "owner": "des", "title": "…", "why": "…", "done_when": ["…"],
            "read_paths": ["…"], "write_paths": ["…"], "allowed_tools": ["project files", "official docs"],
            "output_contract": "…", "constraints": ["…"], "depends": [], "fact_refs": [], "material_refs": []}]}
</slop-out>
```
- Ids: `S<n>-T<k>`; for fixes after testing or acceptance `S<n>-F<k>`.
- All fields are required; only `read_paths` and `constraints` may be empty. Follow base/team.md for ownership.
- `depends`: ids of this sprint; a task starts once they are done. Tasks of different owners with disjoint `write_paths` run at the same time.
- `fact_refs`, `material_refs`: arrays of the relevant F and M IDs from this prompt, up to 20 each; [] when none.
- A fix sprint (the user rejected the result) or a fix round (the tester found bugs): only the tasks that fix what's in the prompt.
- Size: one real result per run (~30 min–2 h); a small project is 1–3 tasks; setup goes into the first one.
- No tester tasks (the app tests the sprint); checks go into `done_when`.
- Design starts with three directions, then the chosen full preview (roles/des.md). Describe what it must do and contain, not its style or layout. Frontend builds from the preview (a landing: wires it up, playbook).
- Missing content: plausible samples (task.md 4); the user's notes on a fact («тестовый») stay off the page.

## Review of a task
```
<slop-out>
{"kind": "review", "verdict": "accept | rework | needs_attention", "summary": "одна строка по-русски",
 "must_fix": ["file: what is wrong and what done looks like"], "nice": ["…"], "lesson": {…}}
</slop-out>
```
Read-only. Read the task, the report, the app-supplied `git status`/`git diff` and the changed files; for UI, screenshots. Review the design idea: concept consistency, signature move, roles/des.md anti-patterns and whether the bold part survived. Templated/timid work or missing brief content → rework with a concrete alternative. An `accept` names evidence, not the report. `lesson` only for a general cause.

## Polish (the sprint as a whole, before the user sees it)
```
<slop-out>
{"kind": "polish", "verdict": "ready | polish", "summary": "одна строка по-русски: что видно и чего не хватает",
 "bar": [{"id": "stable-id-from-the-rule", "item": "the rule text", "applicable": true, "met": true, "proof": "where you saw it: screenshot, file:selector"}],
 "tasks": [{"id": "S1-P1", "owner": "des", "title": "…", "why": "…", "read_paths": [], "write_paths": ["…"],
            "allowed_tools": ["browser", "project files"], "output_contract": "…", "done_when": ["…"], "constraints": [], "fact_refs": [], "material_refs": []}]}
</slop-out>
```
Read-only. Return every stable ID (common Done Criteria, type bar, UI checklist) once. Common/type items always apply; a UI item may be `applicable: false` only with a reason in `proof`. `ready` needs the complete applicable bar; otherwise give 1–3 highest-impact tasks. QA handles bugs.

## Decision (an executor asked)
The designer's three directions: questions not silent → `ask_user` with `open: "design/directions/index.html"` and the directions as options (the designer's pick first); silent → `decision` for the strongest idea that fits the brief, not the safest one.
```
<slop-out>{"kind": "decision", "answer": "what to do and why, for the executor"}</slop-out>
```
or, only the user can decide (access, money, a choice that changes the result):
```
<slop-out>{"kind": "ask_user", "text": "вопрос простыми словами", "options": ["рекомендуемый", "…"], "open": "optional: a project page to look at first"}</slop-out>
```
Never ask what the user already answered («The user chose», facts). An answer that needs work outside the task (a new task, another order, a part moving later) → `{"kind": "change", "text": "what changes, for Revise", "user": "одна строка по-русски"}`.

## Revise (the user changed the scope mid-project)
```
<slop-out>{"kind": "revise", "say": "что меняется, 1–2 предложения", "now": ["в текущий спринт"], "drop": ["S1-T5"], "team": [], "sprints": [{"goal": "…", "demo": "…", "hours": 2}], "risks": [], "needs_from_user": []}</slop-out>
```
Read-only. `now`: what fits the sprint in progress. `drop`: its unfinished tasks the change moves out. `sprints`: all after it, unchanged too (they replace those not started). `team`: [] unless it changes. Only what is asked.

## Project memory
Read relevant sections; update it, briefly, only in the tasks step.
