# Halyard — a dsgn showcase

**Live:** [design.dhruvchoudhary.com/design-analytics](https://design.dhruvchoudhary.com/design-analytics)
— the same build, embedded in the main dsgn site once its dsgn-doctor-clean
components were ready for a real page, not just this repo's own deploy.

Halyard is a **fictional** product-analytics workspace. It exists to answer one
question honestly: what do you actually get, in a fresh project, from
[`@dhruvchoudhary/dsgn`](https://design.dhruvchoudhary.com)?

Nothing here is a mockup of a real company. The product name, the workspace
("Northbridge Labs"), the people, the metrics, and every line of copy are
invented for this demo.

## The prompt that built this

This is the actual brief given to a design-focused Claude Code agent, verbatim,
no edits. Everything below — the five views, the chart, the token system, the
component installs — came from this one prompt plus the agent's own read of
`dsgn`'s philosophy docs and component registry:

> Build a standalone showcase/demo site that proves out `dsgn`, a copy-paste
> component registry + design-philosophy Claude Code skill published on npm as
> `@dhruvchoudhary/dsgn`... The goal is a real, working example of what
> someone gets when they install `dsgn` into a fresh project — this will
> eventually be screenshotted and used to advertise the tool alongside the
> prompt/skill that built it, so it needs to actually look good, not just
> function.
>
> **Where to build it**: a brand-new standalone Next.js project in a fresh
> sibling directory... NOT inside the monorepo. This needs to be a genuine
> external consumer of the published package (`npx @dhruvchoudhary/dsgn add
> <component>`), not an internal workspace shortcut.
>
> **Concept**: an ORIGINAL SaaS analytics dashboard UI for an invented product
> with an invented name. Real, plausible-looking content (metrics, chart
> placeholders, a data table of rows, filters) is fine and expected — but do
> NOT use any real company's name, logo, actual brand colors, or copied
> marketing copy.
>
> **Stack**: Next.js (App Router), React, Tailwind CSS v4, TypeScript...
>
> **Style voice**: use the `corporate` voice... read `philosophy/` and
> `skills/dsgn/agents/corporate.md` in the source monorepo for its real
> documented rules before styling anything, don't guess at what "corporate"
> means.
>
> **Install real components via the real CLI**... this is dogfooding, don't
> hand-copy component source files. Build a dashboard that plausibly uses a
> good spread of the 36-component registry: sidebar/top nav, stat cards, a
> data table with row actions, filter controls..., a Sheet or Dialog for a
> settings/detail panel, Tabs for switching between views, a Toast for
> confirming an action, Tooltips on icon-only buttons, and a command palette
> for search — check the reference docs for the full real list and real prop
> signatures before using any component; don't invent props that don't exist.
>
> **Verify before reporting done**: dev server runs with no console/page
> errors, `tsc --noEmit` clean, visually reviewed at both a desktop and phone
> viewport...

The full prompt (with exact file paths and every constraint) is the commit
message on the first substantive commit in this repo's history.

## How it was built

This project is a genuine external consumer of the published package — no
workspace link, no hand-copied component sources.

```bash
npx create-next-app@latest dsgn-showcase-analytics \
  --ts --tailwind --eslint --app --import-alias "@/*"

npx @dhruvchoudhary/dsgn init
npx @dhruvchoudhary/dsgn add button card badge input separator tabs table \
  tooltip dropdown-menu sheet select combobox command toast toggle-group \
  slider progress avatar checkbox skeleton scroll-area breadcrumb \
  alert-dialog hover-card empty-state switch popover dialog
npx @dhruvchoudhary/dsgn add recipe:team-members
```

That is 29 components plus one composed recipe, all living in
`components/dsgn/` as source this project owns and has edited.

Style voice: **corporate**, from `skills/dsgn/agents/corporate.md` — neutral
near-white/near-black, a single desaturated blue accent, 1px borders instead of
shadows, `--radius-scale: 0.6`, and no motion over 250ms.

## Structure

| Path | What lives there |
|---|---|
| `app/globals.css` | The whole token system: raw values → semantic aliases → `@theme inline`. A rebrand is an edit to the raw values and nothing else. |
| `lib/analytics.ts` | Data layer. Imports no React, no Next, no component — the philosophy's first pillar as a real boundary, not a naming convention. |
| `lib/theme.ts` | The theme as an external store (`data-theme` + localStorage), read via `useSyncExternalStore`. |
| `lib/views.ts` | The view registry the sidebar, breadcrumb, and command palette all read. |
| `components/dsgn/` | Installed registry components. Local edits are marked with a `LOCAL FIX` or voice-edit comment saying why. |
| `components/` | Everything Halyard-specific: the shell, the five views, the SVG chart, the icon set. |

## Local edits to installed components

Marked in-file. Four were upstream bugs at the time this was built — all four
are now fixed in the published registry itself (`combobox`/`alert-dialog`'s
broken imports, the popover width, `Checkbox` indeterminate, and `Slider`'s
`aria-label`), found by dogfooding this exact showcase. The rest are voice
decisions:

- `combobox.tsx`, `alert-dialog.tsx` — sibling-relative imports (`../button/button`)
  rewritten to the `@` alias. As shipped they do not resolve in a consumer project.
- `combobox.tsx` — the popover width utility rewritten from Tailwind v3's
  square-bracket custom-property syntax to v4's parenthesis form.
- `checkbox.tsx` — added `indeterminate` styling and a dash glyph.
- `slider.tsx` — `aria-label`/`aria-labelledby` forwarded to the thumb, which is
  the element carrying `role="slider"`.
- `command.tsx`, `dialog.tsx`, `sheet.tsx`, `alert-dialog.tsx` — `backdrop-blur`
  removed (the corporate voice rules out glass panels); `CommandDialog` given
  `role="dialog"`/`aria-modal`.
- `tabs.tsx` — pill radius pulled back to the project's radius scale.
- `recipes/team-members.tsx` — placeholder `@acme.co` rows replaced; the
  recipe's own `max-w-lg` card chrome dropped, since it sits inside a Card here.

## Run it

```bash
npm install
npm run dev
```

Verified with `tsc --noEmit`, `eslint`, `next build`, and Playwright captures at
1440px and 390px in both themes.
