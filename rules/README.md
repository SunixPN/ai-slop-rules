# rules/: instructions for the Lampa MYD team

What every agent gets in its prompt, assembled by the orchestrator in the order of `manifest.json`:

| Folder | What | Who gets it |
|---|---|---|
| `base/` | security and trust (protected), working on your own, quality bar, token economy, skills and tools, how the team works, lessons | every agent |
| `roles/` | one file per role: duties, rights, formats, done criteria | that role |
| `protocols/` | how to answer in a particular app conversation (`intake.md`: Ailee's interview, a `<slop-ui>` JSON block the UI is drawn from) | runs of that conversation only |
| `modes/` | question depth (`ask.md`), team mode (`quality.md`); only the section for the project's setting | everyone |
| `playbooks/` | defaults per project type: stack, contents, done criteria, assumptions | everyone on that project |
| `providers/` | differences between Claude Code, Codex and Gemini CLI | agents on that provider |
| `knowledge/` | verified how-to recipes (WordPress, Bitrix, bots…), read on demand, not in the prompt | everyone, when needed |

- Rules are English (the agent protocol is English, and it costs fewer tokens). The owner's overview in Russian: [docs/AGENT-RULES.md](../docs/AGENT-RULES.md).
- They reach the CLI through launch parameters, not as files in the user's project folder.
- They change only through the learning pipeline (docs/AGENT-RULES.md «Обучение») or by hand; `protected` files only by hand.
- Never name a file here `claude.md`, `agents.md` or `gemini.md` (any case): Windows ignores case, and the CLIs load such files as their own instruction files (CLAUDE.md, AGENTS.md, GEMINI.md) when they work in this folder.
