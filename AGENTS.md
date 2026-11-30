# Project guidance

## Goal

- Build shared-element transitions between cooperating sites on **unrelated
  domains**, for example `https://uniform.site` and `https://victor.cafe`.
  - Different registrable domains and different top-level domains must work.
  - Both sites install the handoff runtime and agree on element names. They do
    not need to share an origin, a parent domain, or a hosting deployment.
  - The `.localhost` hostnames are development stand-ins. The example production
    domains describe the intended use; they are not evidence of a deployment.
- Evaluate transport and animation changes against this cross-domain goal.
  - Parent-domain cookies, shared origin storage, and a shared worker cannot
    provide a direct shared channel between unrelated domains.
  - Moving all sites onto one origin does not satisfy the project goal.
  - The native same-origin transition demo is a comparison, not the primary
    implementation.

## Current implementation

- [Uniform](./apps/uniform/), [Victor](./apps/victor/), and
  [Whiskey](./apps/whiskey/) are independent Next.js apps.
  - Their local destination URLs live in
    [the site switcher](./packages/sites-nav/index.tsx).
  - Shared transition behavior lives in [handoff](./packages/handoff/). Read its
    [README](./packages/handoff/README.md) for component usage and details.
- [HandoffHead](./packages/handoff/src/handoff-head/handoff-head.tsx) initializes the runtime
  through an early inline script and imports the stylesheet.
- [HandoffElement](./packages/handoff/src/handoff-element.tsx) sets the
  app-supplied `data-handoff-id` on its DOM element.
  - Use the same ID for corresponding elements across sites and keep IDs unique
    within each handoff. When links share a label ID, the clicked link supplies
    its label's rectangle.
  - Do not add `transitionKey` or a fallback to `href`.
  - Only innermost nested registered elements participate; disconnected elements
    are excluded.
- [HandoffLink](./packages/handoff/src/handoff-link.tsx) wraps its label in a
  `<span is="handoff-element">`. It measures participants and performs
  full document navigation.
  - Measurements contain viewport-relative `top`, `left`, `bottom`, and `right`
    in that order.
  - The destination fragment begins with `#__::handoff::` and separates rectangle
    entries with `|`. Each entry uses a URL-encoded ID followed by `=` and its
    comma-separated coordinates. A payload replaces the existing fragment.
  - Optional exit fades finish before `location.assign()` loads the destination.
- [The destination runtime](./packages/handoff/src/handoff-head/handoff-head-script.ts) reads the fragment,
  waits for visibility and element registration, and pairs elements by name.
  - It places destination elements at the incoming rectangles with translation
    and scaling, then calls `document.startViewTransition()` within the destination
    document to animate them into their normal layout over 320 ms.
  - It removes the fragment with `history.replaceState()` and cleans up temporary
    styles and its adopted stylesheet.
  - Arrival runs for fresh document navigation. Lifecycle handling prevents stale
    work during departure, prerendering, and back/forward-cache restoration.
- [HandoffExit](./packages/handoff/src/handoff-exit.tsx) uses a `display: contents`
  wrapper to fade its visible direct DOM children and their descendants over
  240 ms before departure.
  - It adds no registration, geometry, or arrival animation. Explicitly nested
    shared elements retain their own registration.
- The transfer contains **geometry only**.
  - Source DOM, text, images, and rendered pixels are not transferred. Both arrival
    snapshots contain destination content.
  - Departure and arrival are separate transitions with a document load between
    them. This is not a continuous native cross-document transition across domains.
  - Cookies, workers, snapshot payloads, iframe relays, and POST navigation are
    not implemented as handoff transports.
- [The stylesheet](./packages/handoff/src/handoff-head/handoff-styles.css) also enables native
  eligible same-origin transitions with `@view-transition { navigation: auto; }`.
  - The custom runtime uses browser APIs directly without compatibility checks.
    Preserve lifecycle guards and transition-error cleanup.

## Planned experiments

- Read [the cross-domain data plan](./.planning/cross-domain-data.md) before
  changing the payload or arrival rendering. It describes proposals, not shipped
  runtime behavior.
- The next proposed experiment sends the actual source label alongside its named
  rectangle in the URL fragment. The destination would render a temporary source
  label for the old snapshot and reveal its own content in the update callback.
  - Preserve rectangle-only arrivals from older senders and distinguish a missing
    text field from an explicitly empty label.
  - Preserve React-owned destination content and include temporary elements and
    styles in lifecycle and transition-error cleanup.
  - Use the shared logo artwork already shipped by both sites; artwork IDs and
    bitmap payloads remain later options.
- Evaluate a first-click, same-tab navigation on a fresh destination visit, then
  repeat between actual unrelated HTTPS domains. Include changed source text,
  different viewport sizes, missing and empty text fields, and reduced motion.
- An iframe preview does not deliver data to a subsequent top-level document.
  A persistent iframe shell keeps its own origin in the address bar and does not
  satisfy the ordinary top-level navigation goal.

## Working in this repository

- Treat the active [handoff runtime](./packages/handoff/src/handoff-head/handoff-head-script.ts) and its exported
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
