# Handoff contributor guide

## Goal

- Build a shared-element handoff for ordinary, same-tab navigation between cooperating sites on unrelated registrable domains, including different top-level domains. It must work on the visitor’s first trip from one site to the other.
- Each site serves its own document, installs the runtime, and agrees on the IDs for corresponding elements. Keep the handoff independent of shared origin storage, parent-domain cookies, and a persistent iframe shell.
- The demo uses three local HTTPS hosts. `https://uniform.site` and `https://victor.cafe` are examples for reasoning about the intended deployment.

## Package boundaries

- A package under `packages/` must never import or re-export anything from another package under `packages/`. This includes type-only imports, dynamic imports, and imports by relative path or alias.
- Compose workspace packages only in `apps/`. When a feature needs multiple packages, the app imports them and wires them together.
- Give each shared demo feature its own package, as with `@packages/hero-message`, `@packages/signal-flag`, and `@packages/box-cluster`.
- Give each workspace under `packages/` the `package` tag in its `turbo.json`. The root `lint` script checks these boundaries.

## Styling

- Always prefer Tailwind CSS utilities on the element that owns the style. Use a CSS file only for styles that require global scope, such as view-transition pseudo-elements and font registrations, or when a demonstrated performance requirement calls for one.

## Demo structure

- The [Uniform](./apps/uniform/src/app/header.tsx), [Victor](./apps/victor/src/app/header.tsx), and [Whiskey](./apps/whiskey/src/app/header.tsx) headers choose their own layout and handoff participants. [The sites package](./packages/sites/index.ts) supplies the names and local URLs. Each header renders the current site as a non-link with `aria-current="page"` and the other sites as handoff links.
- Every site's `/` is a step of the [tour](./packages/tour/index.tsx), and `/slow` is the same page at a fifth of the speed. Each app's `tour.tsx` supplies the copy, layout classes and next site, and its `tour-payload.tsx` passes the hash codec to the [payload panel](./packages/tour/payload.tsx). Keep the `tour-*` handoff IDs the same on all four sites, except `tour-payload-<domain>`, which is site-specific so the panel fades in once the other elements have moved.
- Each app header composes the logo artwork inside `header-logo` and transfers its artwork and bounds. The site name uses `header-site-name` and `transferAll`. Wrap each of the three menu triggers in a `HandoffElement` with a site-specific `header-menu-<site>-<menu>` ID and `transferAll`. Base UI renders its popup and items in a portal outside the header. [Shared header](./packages/header/index.tsx) · [Hexagon](./packages/logo/index.tsx) · [HeaderMenu](./packages/header/menu.tsx)
- The native Sites navigation contains the resizing bar. Its only direct child is the resizing `HandoffElement`, `sites-nav`, with `transfer={{ bounds: true }}`. Its three `site-nav-link-<site>` labels each use `transferAll`. Keep each label centered inside its immediate navigation item with flex alignment so its baseline stays stable when the transition ends.
- Every HandoffElement requires an `axis` of `inline` or `block`. Keep it consistent across pages for a given ID. The Sites bar is block-level and the labels use inline.

## Handoff runtime

- At the start of the root layout’s body, render `HandoffHead` with the app’s hash codec. Its bootstrap uses `useServerInsertedHTML` to emit the native inline initializer once per document before the parser reaches the header. Client remounts reuse the installed runtime. Each app’s Tailwind stylesheet scans the handoff, header, box-cluster, hero-message, and signal-flag packages for the utilities they use. [HandoffHead](./packages/handoff/src/handoff-head.tsx) · [HandoffHeadClient](./packages/handoff/src/handoff-head-client.tsx) · [Example app stylesheet](./apps/uniform/src/app/globals.css)
- [HandoffElement](./packages/handoff/src/handoff-element.tsx) renders an autonomous `<handoff-element>` with a `<handoff-surface>` child and forwards `aria-label`. [HandoffLink](./packages/handoff/src/handoff-link.tsx) renders a native `<a>`. Handle same-tab handoff clicks with a delegated document listener. When the link has a `data-handoff-id`, its label is a `<handoff-element>`. Keep `data-handoff-id` explicit and unique within a handoff. Do not add `transitionKey` or derive identity from `href`. If links reuse the clicked label’s ID, the clicked link supplies that measurement.
- Prepare the handoff fragment on hover and measure on click when there is no current preparation for that link. Include innermost connected participants with transfer enabled and any containing participant explicitly configured to send bounds alone. Skip other ancestors of eligible participants. The defaults send viewport bounds and nonblank text. A `transfer` object selects individual fields, and `transferAll` enables bounds, text, and all seven supported typography properties. The [package README](./packages/handoff/README.md) lists the fields.
- The fragment starts with `#:!!!:𓂩`. Use the [hash codec](./packages/handoff-hash-codec/index.ts) to write each participant as `&____<id>&` followed by its fields. Encode the first two font families and round pixel values to the nearest tenth. The browser serializes 𓂩 as `%F0%93%82%A9`. Keep the incoming fragment in the URL when reading it and in the departing page’s history entry. For the next handoff, write fresh measurements into the destination URL and include any original anchor as the `scrollTo` field.
- Read the fragment at startup. Match each arriving element by ID and check the incoming axis when present.
- Prefer `document.startViewTransition()` for incoming handoffs. Wait for the destination markup and start one native transition. Give each participant its own view-transition name so the browser animates the matches, entrances, and exits separately. Use element-scoped transitions as a fallback when only `Element.startViewTransition()` is available. Do not use `Element.animate()` or manual Web Animations API timelines.
- Use the matching entry’s transferred viewport bounds, text, and typography for the old appearance. Preserve the destination children and restore the destination appearance in the transition’s update callback.
- On a handoff, keep each destination-only header menu trigger invisible for 500 ms, then fade it in linearly over the shared duration. Show the live element immediately on direct visits, axis mismatches, and unmatched non-menu IDs.
- Once the parser finishes the destination markup, render each source-only entry that has bounds and nonblank text at its transferred position with its transferred typography. Fade it out linearly over the shared transition duration. An outgoing menu label and its chevron fade together. [Menu styles](./packages/header/menu.css)
- The stylesheet sets `--view-transition-duration-ms` to `800`. Show the ordinary destination page when the visitor prefers reduced motion or neither transition API is available. [Transition styles](./packages/handoff/src/view-transitions.css)

## Planned experiments

- Read the [cross-domain data plan](./.planning/cross-domain-data.md) before changing the payload or arrival rendering. Use the shared artwork already available on both sites and preserve React-owned destination children.
- Compare a changed source label with a bounds-only sender, missing or empty text, and different viewport sizes. Start with a first-click local handoff, then repeat between unrelated HTTPS domains. The sender currently omits empty and whitespace-only text. Artwork identifiers and bitmap payloads are later experiments.
- Use the earlier local Chrome trace as a historical baseline when measuring the current bootstrap. Record the first visible frame, header and switcher readiness, and when each matched element starts its transition. [First-frame timing notes](./.planning/astra-advice.md)

## Working in this repository

- Implement the current design directly. Preserve compatibility with retired formats or APIs only when explicitly requested.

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
