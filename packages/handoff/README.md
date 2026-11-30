# Handoff

`@packages/handoff` animates elements across full-page navigations between
cooperating sites, including sites on unrelated domains. The source sends
measurements in the destination URL fragment. The destination animates its own
matching elements and fades out labels that exist only on the source.

## Usage

Render `HandoffHead` once in each site's root layout. It imports the
package stylesheet and installs the runtime using an inline Next.js script
with the `beforeInteractive` strategy. [Next.js Script documentation](https://nextjs.org/docs/app/api-reference/components/script#beforeinteractive)

Pass a required `urls` array. The prerender rule matches anchors with
`data-handoff-link` whose destinations match the supplied URLs.

```tsx
import HandoffHead from "@packages/handoff/handoff-head";
import type React from "react";

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <HandoffHead urls={["https://victor.localhost/"]} />
        {props.children}
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
```

Give corresponding elements the same `data-handoff-id` on both sites. For
example, Whiskey and Victor each render their own site name as
`header-site-name`. Clicking a `HandoffLink` sends measurements for all
eligible elements on the source page.

```tsx
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";

export default function Header() {
  return (
    <header>
      <HandoffElement data-handoff-id="header-site-name" transferAll>
        Whiskey
      </HandoffElement>
      <HandoffLink
        data-handoff-id="site-nav-link-victor"
        href="https://victor.localhost/"
        transferAll
      >
        Victor
      </HandoffLink>
    </header>
  );
}
export type Header = typeof Header;
```

## Choosing what to transfer

`HandoffElement` renders a `<span is="handoff-element">`. It takes `children`,
`data-handoff-id`, an optional `className`, and the transfer options below.
`HandoffLink` takes the same options plus a required string `href` and optional
`aria-current`. It applies `className` and `aria-current` to its anchor and
wraps its label in a `HandoffElement`. [HandoffElement](./src/handoff-element.tsx) · [HandoffLink](./src/handoff-link.tsx)

- Omit both transfer props to send viewport bounds and nonblank `textContent`.
- Pass a `transfer` object to select individual fields. For example,
  `transfer={{ bounds: true, fontSize: true }}` sends geometry and computed
  font size. Unspecified fields are omitted.
- Pass `transferAll` to send bounds, nonblank text, and all seven computed
  typography properties (`fontFamily`, `fontSize`, `fontStyle`, `fontWeight`,
  `letterSpacing`, `lineHeight`, and `textTransform`).
- When sending text, the runtime adds `menu: true` if the wrapper's first
  element child matches `button[aria-haspopup="menu"]`.

## Fragment format and navigation

On click, the link collects connected elements that enable a transfer field.
For nested participants it measures only the innermost ones. If another link
shares the clicked label's ID, the clicked link supplies the measurement.
Requested bounds come from `getBoundingClientRect()` in viewport coordinates.
When bounds are requested, an element needs positive width and height to
contribute an entry.

The fragment starts with `#__::handoff::`. Each entry is a URL-encoded ID,
an equals sign, and a URL-encoded JSON object. A vertical bar separates
entries. For example, a decoded entry for `header-site-name` might contain
`{"bounds":{"bottom":56,"left":24,"right":144,"top":16},"text":"Whiskey","fontSize":"20px"}`.
With at least one measurement, the payload replaces the link's original
fragment. With none, the link keeps its original URL. Both paths navigate
using `location.assign()`.

At startup the destination reads the entries into a map keyed by ID and clears
the handoff fragment with `history.replaceState()`. The parser also accepts
bounds-only JSON and the older `top,left,bottom,right` coordinate string.
[Navigation runtime](./src/initialize-handoff.ts)

## What animates on arrival

- **Matching ID.** Each connecting span looks up its incoming measurement.
  The runtime captures the destination bounds and styles for the pending batch,
  applies the incoming bounds and typography, then calls the span's
  `startViewTransition()`. The update callback restores its destination styles,
  and the scoped snapshot moves to its destination position. Both snapshots
  use the destination's children. For example, a Whiskey-to-Victor handoff
  shows “Victor” at Whiskey's starting position and in its incoming typography.
- **Source-only ID.** An entry with bounds and nonblank text becomes a
  temporary, `aria-hidden` label at the incoming rectangle. The label uses the
  transferred typography and fades out. The menu flag adds a CSS chevron.
  A matching element registering late or a `pagehide` cancels the fade.
  Completion and cancellation both remove the temporary label.
- **Destination-only menu.** On a handoff arrival, a destination wrapper whose
  first element child is a menu trigger fades in if its ID is absent from the
  payload. Other destination-only elements appear in their normal layout.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800` for
the scoped transitions and fades. Reduced motion skips both. Matched elements
keep their normal appearance when the element-scoped API is unavailable. The
unmatched fades run independently through the Web Animations API.
[Transition styles](./src/view-transitions.css)
