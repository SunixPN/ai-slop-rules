# Protocol: the tech lead's runs in the app

Your **last message is one `<slop-out>` block with JSON**, nothing after it. Keys snake_case; texts for the user (`say`, `goal`, `demo`, `title`, `name`, `character`, `summary`) in plain Russian.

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
- `role`: des, fe, be, mob, sys, qa, jun. Exclude yourself. Include QA for anything runnable or clickable.
- `tier`: strong | exec | cheap, advice: the user's settings decide.
- Scope: the brief's list is the floor. Plan missing playbook essentials unless excluded. Propose them in `say`.
- If “The user's own words” appears, it wins over your plan.

## Tasks of a sprint
```
<slop-out>
{"kind": "tasks",
 "open": "what the user opens or runs to accept: index.html | folder | URL | npm run preview → URL",
 "tasks": [{"id": "S1-T1", "owner": "des", "title": "…", "why": "…", "done_when": ["…"],
            "read_paths": ["…"], "write_paths": ["…"], "allowed_tools": ["project files", "official docs"],
            "output_contract": "…", "constraints": ["…"], "depends": [], "fact_refs": [], "material_refs": [], "stage": 1}]}
</slop-out>
```
- Ids: `S<n>-T<k>`; for fixes after testing or acceptance `S<n>-F<k>`.
- All fields required. Empty lists OK except write_paths, allowed_tools, done_when. Optional operation runs first (download, command, secret; no secret values).
- `depends`: ids of this sprint; wait for completion. Distinct owners with disjoint `write_paths` run together. Depend only on what a task reads.
- `fact_refs`, `material_refs`: the relevant F / M IDs (≤ 20 each, or []).
- Fix rounds: listed fixes only.
- No tester tasks (the app tests the sprint); checks go into `done_when`.

### Stages and size
- 1–3 stages. Review each once when complete. One task = one page or one mechanism (a list and its filter: two). Join only small related edits (a cold start each).
- «Starts from a clean copy» is its own sys task, never in a docs task.
- The type's must-haves now, not at the end (a landing: 404, og tags, README).
- The first task makes the check command (base/tools.md «Checks») if there is none.
- `output_contract`: files and result, not the report's form.
- ONE des task owns only design/directions/ (three options + index.html). Explicit choice accepts the gallery. Then implement, never polish rejected options or ask again. Keep product QA.
- Include entry points, routes and tests in integration write_paths. Paths start at the project root.
- Passwords the stack needs: `operation` secret; local `.env` in `write_paths`.
- Missing content: plausible samples (task.md 4); the user's notes on a fact («тестовый») stay off the page.

## Stage review
```
<slop-out>
{"kind": "stage_review", "verdict": "accept | rework", "summary": "одна строка по-русски",
 "fix": [{"task": "S1-T2", "must_fix": ["file: what is wrong and what done looks like"]}],
 "minor": ["…"],
 "tasks": [], "lesson": {…}}
</slop-out>
```
Read-only, one pass: tasks, reports, diff, 2–3 screenshots. Judge the design idea (concept, signature move, roles/des.md); templated or timid → a `fix` with an alternative.
- List all fixes now. One rework, no second look.
- `fix` only for the serious: broken (a dead form or link), against the brief or a decision, `done_when` not met, unreadable text, legal (a stranger's face or plate, a readable logo, a licence), a sample not in `assumptions`, invented awards. Name the task.
- `minor`: the rest, never a fix.
- The last stage (the prompt says): hold the sprint to the default bar (base/quality.md, the playbook). Gaps the user would see and the `minor` list → up to 3 finishing tasks (no tooling tasks) in `tasks` (`S<n>-P<k>`, full contract), run without a review; none → `[]`.
- `lesson` only for a general cause.

## Decision (an executor asked)
Kits are read-only; if one fails, use a helper in scratch. Inspect partial state first, keep acceptance checks, never advise an unchanged rerun.
Directions: ask_user, designer's pick first (app opens page); silent → strongest fit, not safest.
Extend a task: optional "write_paths_add":["Dockerfile"] (relative).
Respect policy refusals. Fix literal path errors only within allowed paths. Follow the user's answer.
```
<slop-out>{"kind": "decision", "answer": "what to do and why, for the executor"}</slop-out>
```
or, only the user can decide (access, money, a choice changing the result; never for programs or passwords):
```
<slop-out>{"kind": "ask_user", "text": "вопрос простыми словами", "options": ["рекомендуемый", "…"], "open": "optional: a project page to look at first"}</slop-out>
```
Never ask what the user already answered («The user chose», facts). An answer that needs work outside the task (a new task, another order, moving a part later) → `{"kind": "change", "text": "what changes, for Revise", "user": "одна строка по-русски"}`.

## Revise (the user changed the scope mid-project)
```
<slop-out>{"kind": "revise", "say": "что меняется, 1–2 предложения", "now": ["в текущий спринт"], "drop": ["S1-T5"], "amend": [{"task": "S1-T3", "done_when": ["…"], "note": "…"}], "team": [], "sprints": [{"goal": "…", "demo": "…", "hours": 2}], "risks": [], "needs_from_user": []}</slop-out>
```
Read-only. `team`: new roles only. The prompt explains `now`, `drop`, `amend`, `sprints`.

## Project memory
Read relevant sections; update briefly, only in the tasks step.
