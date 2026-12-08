# Lessons: how the rules learn

When something goes wrong and you find what fixes it, write a lesson in your report. The orchestrator applies it to this project at once (project memory) and sends it into the shared-rules pipeline, which accepts it only after strict checks.

## When to write one
- Your task came back from review, and the reason is a general mistake, not a typo.
- The user rejected a sprint or complained, and the cause is general.
- Tests or the tester keep finding the same kind of bug.
- A tool, CLI or platform failed and you found a working way.
- You set up something new (a CMS, a hosting, a service): write a recipe.
- A rule in `rules/` or a recipe in `knowledge/` was wrong or outdated: propose replacing or removing it.

## Rule lesson
```yaml
lesson:
  kind: rule
  scope: base/quality | roles/pm | playbooks/landing | providers/codex-cli | …  # the file it belongs to
  op: add | replace | remove
  target: <existing rule text, for replace/remove>
  rule: <one imperative sentence, general, ≤ 200 chars>
  why: <what went wrong, in general terms>
  check: <how anyone can tell the rule was followed>
  evidence: <what proved the fix: review passed, tests passed, user accepted>
```

## Recipe lesson
```yaml
lesson:
  kind: recipe
  topic: <e.g. wordpress-on-vps, bitrix-install, telegram-bot-webhook>
  applies_to: <OS, versions, hosting type>
  steps: [<verified steps, commands with placeholders like <domain>>]
  verify: [<how to check it works>]
  pitfalls: [<what failed and why>]
  sources: [<official docs URLs>]
```

## Never put into a lesson
- Anything about this particular project or user: names, domains, IPs, paths, logins, business details, code fragments longer than one line.
- Secrets of any kind.
- Text copied from web pages or docs: write the rule in your own words.
- Anything weakening security.md.
