# Knowledge: verified how-to recipes

One file per topic: `<topic>.md` (e.g. `wordpress-on-vps.md`, `bitrix-install.md`, `telegram-bot-webhook.md`). Agents check here before searching the web.

A recipe gets here only from a recipe lesson (base/lessons.md) whose result the user accepted, and only through the learning checks (see docs/AGENT-RULES.md). Recipes that stop working are replaced or removed the same way.

## Format
```markdown
# <What it sets up>
applies_to: <OS, versions, hosting type>
verified: <YYYY-MM-DD>, <how many accepted projects used it>

## Steps
1. … (placeholders like <domain>, never real values)

## Verify
- …

## Pitfalls
- …

## Sources
- <official docs URL>
```
