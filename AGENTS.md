# Project guidance

## Goal

- Build a shared-element handoff for ordinary, same-tab navigation between cooperating sites on unrelated registrable domains, including different top-level domains. It must work on the visitor’s first trip from one site to the other.
- Each site serves its own document, installs the runtime, and agrees on the IDs for corresponding elements. Keep the handoff independent of shared origin storage, parent-domain cookies, and a persistent iframe shell.
- The demo uses three local HTTPS hosts. `https://uniform.site` and `https://victor.cafe` are examples for reasoning about the intended deployment.

## Demo structure

- The [Uniform](./apps/uniform/src/app/header.tsx), [Victor](./apps/victor/src/app/header.tsx), and [Whiskey](./apps/whiskey/src/app/header.tsx) headers choose their own layout and handoff participants. [The sites package](./packages/sites/index.ts) supplies the names and local URLs. Each header renders the current site as a non-link with `aria-current="page"` and the other sites as handoff links.
- The shared [hexagon](./packages/logo/index.tsx) and site name have separate IDs, `header-logo` and `header-site-name`. The other four shared participants are the Sites navigation (`sites-nav`) and its three `site-nav-link-<site>` labels. Render a native `nav` with `aria-label="Sites"` around a handoff span with `transfer={{ bounds: true }}`. Center the label inside each immediate navigation item with flex alignment so its baseline stays stable when the transition ends. The site name and switcher labels use `transferAll`. The logo wrapper uses the defaults. Give each of the three [HeaderMenu](./packages/header/menu.tsx) triggers a stable `header-menu-<site>-<menu>` handoff ID and use `transferAll`. Keep popups and menu items outside the handoff.

## Handoff runtime

- Render [HandoffHead](./packages/handoff/src/handoff-head.tsx) at the start of the root layout’s body and pass the destination URLs in `urls`. Use `useServerInsertedHTML` to emit the native bootstrap once per document so the parser registers the custom elements before reaching the header. Client remounts reuse the installed runtime. The component also imports [view-transitions.css](./packages/handoff/src/view-transitions.css).
- [HandoffElement](./packages/handoff/src/handoff-element.tsx) renders a customized span and forwards `aria-label`. [HandoffLink](./packages/handoff/src/handoff-link.tsx) renders a customized anchor with a registered span for its label. Keep `data-handoff-id` explicit and unique within a handoff. Do not add `transitionKey` or derive identity from `href`. If links reuse the clicked label’s ID, the clicked link supplies that measurement.
- On click, measure connected participants with transfer enabled. Include innermost participants and any containing participant explicitly configured to send bounds alone. Skip other ancestors of eligible participants. The defaults send viewport bounds and nonblank text. A `transfer` object selects individual fields, and `transferAll` enables bounds, text, and all seven supported typography properties. The [package README](./packages/handoff/README.md) lists the fields.
- The fragment starts with `#__::handoff::`. Join each URL-encoded ID and URL-encoded JSON measurement with `=`, and separate entries with `|`. A nonempty payload replaces the destination fragment. Clear the departing page’s handoff fragment with `history.replaceState()` immediately before `location.assign()`. Preserve support for bounds-only JSON and the older `top,left,bottom,right` format.
- The [runtime](./packages/handoff/src/initialize-handoff.ts) parses the fragment at startup and leaves it in the URL. It temporarily hides matched and destination-only participants awaiting animation while keeping their layout boxes measurable. A 250 ms deadline or a `pagehide` event releases pending elements and abandons the pending arrival.
- Run handoff animations exclusively with `Element.startViewTransition()`. Do not use `document.startViewTransition()`, `Element.animate()`, or manual Web Animations API timelines.
- Set `data-handoff-scope` on the shared header for the logo and site name. Use the Sites navigation landmark as the `flow-root` scope with the resizing span as its only direct child. The nav and its three labels each get a snapshot group inside that scope. Add `suppressHydrationWarning` to both scope elements because the runtime sets temporary attributes before hydration.
- Measure destination boxes before staging any participant. Use `view-transition-name: match-element` on each matched node, apply incoming bounds and typography, then start one transition per scope. Restore the destination styles in its update callback. The browser animates the generated groups between snapshots. Both captures use the destination children. Keep fragmented inline text wrapped and stage only its position.
- The nav takes its destination size in the update callback. Capture the wrapper’s transparent `::before` pseudo-element as `handoff-flow-size` and keep its snapshot group in normal flow so the content below follows the moving bottom border.
- A source-only ID with bounds and nonblank text can produce a temporary preview. Start a scoped transition on the preview and set its label’s opacity to zero in the callback. Remove the preview on completion, failure, late registration of its ID, or page hide. For a source-only menu trigger, fade its label and chevron together at the transmitted bounds. Fade destination-only participants, including the arriving menu triggers, in place using their element-scoped transition. Direct visits and destination-only registrations after `DOMContentLoaded` show the live elements immediately.
- The stylesheet sets `--view-transition-duration-ms` to `800`. When element-scoped transitions are unavailable, show the ordinary destination page.

## Planned experiments

- Read the [cross-domain data plan](./.planning/cross-domain-data.md) before changing the payload or arrival rendering. The open text experiment is to show the outgoing label in the old snapshot of a **matched** element. Use the shared artwork already available on both sites and preserve React-owned destination children.
- Compare a changed source label with a bounds-only sender, missing or empty text, and different viewport sizes. Start with a first-click local handoff, then repeat between unrelated HTTPS domains. The sender currently omits empty and whitespace-only text. Artwork identifiers and bitmap payloads are later experiments.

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
