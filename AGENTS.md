# Project guidance

## Goal

- Build a shared-element handoff for ordinary, same-tab navigation between cooperating sites on unrelated registrable domains, including different top-level domains. It must work on the visitor’s first trip from one site to the other.
- Each site serves its own document, installs the runtime, and agrees on the IDs for corresponding elements. Keep the handoff independent of shared origin storage, parent-domain cookies, and a persistent iframe shell.
- The demo uses three local HTTPS hosts. `https://uniform.site` and `https://victor.cafe` are examples for reasoning about the intended deployment.

## Demo structure

- The [Uniform](./apps/uniform/src/app/header.tsx), [Victor](./apps/victor/src/app/header.tsx), and [Whiskey](./apps/whiskey/src/app/header.tsx) headers choose their own layout and handoff participants. [SitesNav](./packages/sites-nav/index.tsx) supplies the names and local URLs. Each header renders the current site as a non-link with `aria-current="page"` and the other sites as handoff links.
- The shared [hexagon](./packages/logo/index.tsx) and site name have separate IDs, `header-logo` and `header-site-name`. Switcher labels use `site-nav-link-<site>` on every site. The site name, switcher labels, and site-specific menu triggers use `transferAll`. The logo wrapper uses the defaults. [HeaderMenu](./packages/header/menu.tsx) supplies the actual menu trigger.

## Handoff runtime

- Render [HandoffHead](./packages/handoff/src/handoff-head.tsx) at the start of the root layout’s body. It imports [view-transitions.css](./packages/handoff/src/view-transitions.css) and installs the runtime via a `beforeInteractive` script.
- [HandoffElement](./packages/handoff/src/handoff-element.tsx) renders a customized span. [HandoffLink](./packages/handoff/src/handoff-link.tsx) wraps that span in a customized anchor. Keep `data-handoff-id` explicit and unique within a handoff. Do not add `transitionKey` or derive identity from `href`. If links reuse the clicked label’s ID, the clicked link supplies that measurement.
- On click, measure only connected, innermost participants with transfer enabled. The defaults send viewport bounds and nonblank text. A `transfer` object selects individual fields, and `transferAll` enables bounds, text, and all seven supported typography properties. A menu trigger with transferred text also carries `menu: true`. The [package README](./packages/handoff/README.md) lists the fields.
- The fragment starts with `#__::handoff::`. Join each URL-encoded ID and URL-encoded JSON measurement with `=`, and separate entries with `|`. A nonempty payload replaces the destination fragment before `location.assign()`. Preserve support for bounds-only JSON and the older `top,left,bottom,right` format.
- The [runtime](./packages/handoff/src/initialize-handoff.ts) parses and clears the fragment at startup. It batches matching spans as they connect, captures their natural layout, then applies incoming bounds and typography. Each span uses its own `Element.startViewTransition()` to return to its destination styles. Matched snapshots use the destination’s children throughout.
- An incoming ID absent from the destination can produce a temporary text preview at its source bounds. A source menu preview gets a CSS chevron. Destination-only menu triggers fade in. Preserve preview cleanup at animation completion, cancellation, late registration of a matching ID, and page hide.
- The stylesheet sets `--view-transition-duration-ms` to `800`. Reduced motion skips both matched transitions and unmatched fades. The matched path checks for the element-scoped API. Unmatched fades use the Web Animations API independently.

## Planned experiments

- Read the [cross-domain data plan](./.planning/cross-domain-data.md) before changing the payload or arrival rendering. The open text experiment is to show the outgoing label in the old snapshot of a **matched** element. Use the shared artwork already available on both sites and preserve React-owned destination children.
- Compare a changed source label with a bounds-only sender, missing or empty text, different viewport sizes, and reduced motion. Start with a first-click local handoff, then repeat between unrelated HTTPS domains. The sender currently omits empty and whitespace-only text. Artwork identifiers and bitmap payloads are later experiments.

## Working in this repository

- Treat the active [handoff runtime](./packages/handoff/src/initialize-handoff.ts) and its exported
  components as the source of truth. Treat files ending in `.<number>.ts` or
  `.<number>.tsx` as archived versions. Ignore them when explaining or updating
  the current implementation, and do not edit them.
- Read applicable app-level agent instructions before editing an app.
- Preserve existing uncommitted changes and re-read files immediately before
  editing. Use the current checkout; do not create Git worktrees.
- Keep changes within the requested scope. Do not change local URLs merely to
  illustrate production domains.
- For documentation changes, format only the edited documents and run
  `git diff --check`. For TypeScript changes, run
  `corepack pnpm exec tsc --noEmit` explicitly.
- Distinguish static checks, local browser behavior, and verification between
  actual unrelated production domains when reporting results.
