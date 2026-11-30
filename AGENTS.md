# Handoff contributor guide

## Goal

- Build a shared-element handoff for ordinary, same-tab navigation between cooperating sites on unrelated registrable domains, including different top-level domains. It must work on the visitor’s first trip from one site to the other.
- Each site serves its own document, installs the runtime, and agrees on the IDs for corresponding elements. Keep the handoff independent of shared origin storage, parent-domain cookies, and a persistent iframe shell.
- The demo uses three local HTTPS hosts. `https://uniform.site` and `https://victor.cafe` are examples for reasoning about the intended deployment.

## Demo structure

- The [Uniform](./apps/uniform/src/app/header.tsx), [Victor](./apps/victor/src/app/header.tsx), and [Whiskey](./apps/whiskey/src/app/header.tsx) headers choose their own layout and handoff participants. [The sites package](./packages/sites/index.ts) supplies the names and local URLs. Each header renders the current site as a non-link with `aria-current="page"` and the other sites as handoff links.
- In the shared header scope, the hexagon wrapper uses `header-logo` and the default transfer options. The site name uses `header-site-name` and `transferAll`. Wrap each of the three menu triggers in a handoff span with a site-specific `header-menu-<site>-<menu>` ID and `transferAll`. Base UI renders its popup and items in a portal outside the header. [Shared header](./packages/header/index.tsx) · [Hexagon](./packages/logo/index.tsx) · [HeaderMenu](./packages/header/menu.tsx)
- The second scope is the native `nav` with `aria-label="Sites"` and `className="flow-root"`. Its only direct child is the resizing span, `sites-nav`, with `transfer={{ bounds: true }}`. Its three `site-nav-link-<site>` labels each use `transferAll`. Keep each label centered inside its immediate navigation item with flex alignment so its baseline stays stable when the transition ends.
- Put `data-handoff-scope` and `suppressHydrationWarning` on both scopes. Place a hidden `<span is="handoff-ready" />` immediately **after** each scope. The marker starts the batch for its previous element sibling as soon as the parser reaches it.

## Handoff runtime

- Render `HandoffHead` at the start of the root layout’s body. Its bootstrap uses `useServerInsertedHTML` to emit the native inline initializer once per document so the parser registers the custom elements before reaching the header. Client remounts reuse those definitions. The required `urls` prop supplies the destinations for an immediate prerender hint on matching handoff anchors. Each app’s Tailwind stylesheet scans the handoff and header sources for the utilities used by the runtime and menus. [HandoffHead](./packages/handoff/src/handoff-head.tsx) · [Bootstrap](./packages/handoff/src/handoff-bootstrap.tsx) · [Example app stylesheet](./apps/uniform/src/app/globals.css)
- [HandoffElement](./packages/handoff/src/handoff-element.tsx) renders a customized span and forwards `aria-label`. [HandoffLink](./packages/handoff/src/handoff-link.tsx) renders a customized anchor with a registered span for its label. Keep `data-handoff-id` explicit and unique within a handoff. Do not add `transitionKey` or derive identity from `href`. If links reuse the clicked label’s ID, the clicked link supplies that measurement.
- On click, measure connected participants with transfer enabled. Include innermost participants and any containing participant explicitly configured to send bounds alone. Skip other ancestors of eligible participants. The defaults send viewport bounds and nonblank text. A `transfer` object selects individual fields, and `transferAll` enables bounds, text, and all seven supported typography properties. The [package README](./packages/handoff/README.md) lists the fields.
- The fragment starts with `#__::handoff::`. Join each URL-encoded ID and URL-encoded JSON measurement with `=`, and separate entries with `|`. A nonempty payload replaces the destination fragment. Clear the departing page’s handoff fragment with `history.replaceState()` immediately before `location.assign()`. Preserve support for bounds-only JSON and the older `top,left,bottom,right` format.
- Parse the fragment at startup and leave it in the destination URL. Keep pending participants measurable with `visibility: hidden`. At `DOMContentLoaded`, close registration for destination-only entrances, start any scopes still waiting for a marker, and create source-only previews. A `pagehide` event releases pending elements and abandons the pending arrival. [Runtime](./packages/handoff/src/initialize-handoff.ts)
- Run handoff animations exclusively with `Element.startViewTransition()`. Do not use `document.startViewTransition()`, `Element.animate()`, or manual Web Animations API timelines.
- Measure destination boxes together within each scope before staging its participants. A match with incoming bounds or typography gets `view-transition-name: match-element`. A text-only match stays live. Stage the incoming geometry and typography, then restore destination styles in the scope’s update callback. Both captures use the destination children. Keep fragmented inline text wrapped and stage only its position.
- The Sites bar takes its destination size in the update callback. Give the bar and its three labels separate snapshot groups. Capture the scope’s transparent `::before` pseudo-element as `handoff-flow-size` and keep its snapshot group in normal flow so the content below follows the moving bottom border.
- Keep destination-only participants hidden for the old capture, then give them a snapshot group in the enclosing scope’s update callback. The arriving menu triggers fade in as part of the shared header transition. Direct visits and destination-only registrations after parsing show the live elements immediately.
- A source-only ID with bounds and nonblank text can produce a temporary preview. Start an individual scoped transition on the preview and set its label’s opacity to zero in the callback. Remove the preview on completion, failure, late registration of its ID, or page hide. The menu stylesheet draws the chevron on both the live trigger and the preview label. [Menu styles](./packages/header/menu.css)
- The stylesheet sets `--view-transition-duration-ms` to `800`. When element-scoped transitions are unavailable, show the ordinary destination page. [Transition styles](./packages/handoff/src/view-transitions.css)

## Planned experiments

- Read the [cross-domain data plan](./.planning/cross-domain-data.md) before changing the payload or arrival rendering. The open text experiment is to show the outgoing label in the old snapshot of a **matched** element. Use the shared artwork already available on both sites and preserve React-owned destination children.
- Compare a changed source label with a bounds-only sender, missing or empty text, and different viewport sizes. Start with a first-click local handoff, then repeat between unrelated HTTPS domains. The sender currently omits empty and whitespace-only text. Artwork identifiers and bitmap payloads are later experiments.
- Use the earlier local Chrome trace as a historical baseline when measuring the current bootstrap. Record the first visible frame, header and switcher readiness, and the start of the outgoing previews. [First-frame timing notes](./.planning/astra-advice.md)

## Working in this repository

- Follow the initializer imported by [HandoffHead](./packages/handoff/src/handoff-head.tsx) when identifying the runtime used by all three sites. The [active initializer](./packages/handoff/src/initialize-handoff.ts) and the [package exports](./packages/handoff/package.json) define the current behavior and public components. Treat files ending in `.<number>.ts` or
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
