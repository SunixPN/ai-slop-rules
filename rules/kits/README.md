# Starter kits

One folder per area (`web/`, later `cms/`, `next/`, `mobile/`, `bot/`, `game/` — docs/QUALITY-PLAN.md). A kit is
working files an agent copies into the project and adapts, written once by a strong model so cheap models start from a
sound base. Only the list of kits (each kit's README.md title) goes into the agents' rules; the files stay out of the
prompt.

Rules for kits:
- Our own code only (no third-party code copied in); no secrets, no network calls at runtime, no dependencies unless the
  kit README says why.
- Every kit has a README.md: the title line (shown to agents), the files, how to use, what not to do.
- Visual kits are checked on screenshots before they ship (all styles, 360, 390, 768, 1440 and 1920 px), text contrast ≥ 4.5:1.
- A kit is a start, never the finished design: the README says what the agent must make its own.
