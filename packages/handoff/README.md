# Handoff

`@packages/handoff` animates elements across full-page navigations between
cooperating sites, including sites on unrelated domains. The source sends
measurements in the destination URL fragment. The destination animates its own
matching elements and fades out labels that exist only on the source.

## Usage

Register the handoff package's `src` directory in each site's Tailwind v4
stylesheet so it generates the utilities for handoff elements and temporary
previews. The demo apps use this path relative to their stylesheet.

```css
@source "../../../../packages/handoff/src";
```

Render `HandoffHead` once at the start of the root layout's body. It imports
the package stylesheet and emits a native inline script so the browser
registers the custom elements before parsing the header. [HandoffHead](./src/handoff-head.tsx)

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
      <HandoffElement
        aria-label="Sites"
        as="nav"
        data-handoff-id="sites-nav"
        transfer={{ bounds: true }}
      >
        <HandoffLink
          data-handoff-id="site-nav-link-victor"
          href="https://victor.localhost/"
          transferAll
        >
          Victor
        </HandoffLink>
      </HandoffElement>
    </header>
  );
}
export type Header = typeof Header;
```

## Choosing what to transfer

`HandoffElement` accepts a native HTML tag in `as` and defaults to
`<span is="handoff-element">`. With `as="nav"` and `aria-label="Sites"`, it
renders the navigation landmark itself. The runtime defines the customizations
for `span` and `nav` at startup and registers other native tags as it discovers
their handoff markup. `HandoffElement` also accepts `children`, a required
`data-handoff-id`, an optional `className`, and the transfer options below.
`HandoffLink` takes `children`, `data-handoff-id`, the transfer options, and a
required string `href`. It applies its optional `className` and `aria-current`
to the anchor and wraps its label in a `HandoffElement` span. [HandoffElement](./src/handoff-element.tsx) · [HandoffLink](./src/handoff-link.tsx)

- Omit both transfer props to send viewport bounds and nonblank `textContent`.
- Pass a `transfer` object to select individual fields. For example,
  `transfer={{ bounds: true, fontSize: true }}` sends geometry and computed
  font size. Unspecified fields are omitted.
- Pass `transferAll` to send bounds, nonblank text, and all seven computed
  typography properties (`fontFamily`, `fontSize`, `fontStyle`, `fontWeight`,
  `letterSpacing`, `lineHeight`, and `textTransform`).

## Fragment format and navigation

On click, the link collects connected elements that enable a transfer field.
When participants are nested, it measures the innermost ones. A containing
element also contributes its own entry when explicitly configured with
`transfer={{ bounds: true }}` and no text or typography fields enabled. Other
ancestors of eligible participants are skipped. If another link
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

The runtime first measures the batch of matched elements in the destination layout.

- **Bounds-only container.** When a matched element contains registered participants and receives only geometry, its live width, height, and translation animate from the incoming rectangle to the measured layout. For `sites-nav`, the bottom border and the content below it follow the bar’s changing height. The runtime measures each label again while the bar is at its source bounds. The label’s scoped transition covers the remaining displacement inside the moving bar.
- **Matching leaf.** The runtime applies the incoming size and typography, adjusts the margins to reserve the element’s destination space, and reveals it at the source position. Calling the element’s `startViewTransition()` captures that appearance.
  The update callback restores the destination styles and pauses an additive
  translation on the element at time zero. This holds it at the source position for
  the new snapshot too. When `transition.ready` resolves, the translation plays
  to zero and the element reaches its measured destination. Both snapshots use the
  destination's children, so a Whiskey-to-Victor handoff shows “Victor” in both.
  A multiline inline label preserves its line breaks and animates only its
  position when the sender provides bounds.
- **Source-only ID.** An entry with bounds and nonblank text becomes a
  temporary, `aria-hidden` label at the incoming rectangle. The label uses the
  transferred typography and fades out.
  A matching element registering late or a `pagehide` cancels the fade.
  Completion and cancellation both remove the temporary label.
- **Destination-only ID.** An element whose ID is absent from the payload appears
  in its normal layout.

Pending wrappers retain their layout boxes. If the HTML parser is still
inside a matched element, the runtime waits another frame before measuring the
batch. This gives streamed children, such as the logo SVG, time to supply the
element's dimensions. If preparation exceeds 250 ms or a `pagehide` interrupts it,
the runtime reveals the wrappers and discards the pending arrival. Later
children appear in their normal positions.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800` for
the scoped transitions and fades. Matched elements
keep their normal appearance when the element-scoped API is unavailable. The
unmatched fades run independently through the Web Animations API.
[Transition styles](./src/view-transitions.css)
