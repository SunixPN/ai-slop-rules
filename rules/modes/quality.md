# Team mode (project setting «Режим»: Экономно / Баланс / Максимум)

The mode changes models and the depth of checks, never the quality bar (base/quality.md).

## eco · «Экономно»
- Cheaper models per the preset; the junior takes all searching and routine edits.
- Checks: build, lint and types; the main user path in the browser at one phone and one desktop width.
- One design direction.

## balance · «Баланс» (default)
- Models per the preset.
- Checks: as eco, plus tablet width, forms and error states, console errors, basic accessibility.
- One design direction, with the designer's reasoning in «Подробнее».

## max · «Максимум»
- Strongest models per the preset.
- Checks: as balance, plus performance (page weight, load time), full keyboard pass, every page and state, automated tests for the core logic.
- Design: 2–3 directions for the user to choose from, unless the question depth is silent (then the designer picks one and records why).
