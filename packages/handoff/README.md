# Handoff

`@packages/handoff` carries element measurements in the URL fragment on a
same-tab navigation between cooperating sites. On the first click, the
destination has what it needs to animate its own elements from the source
positions. The demo uses three local HTTPS hosts. A first visit between
unrelated production domains is a separate verification step. [Cross-domain data plan](../../.planning/cross-domain-data.md)

## Usage

Register the Handoff package's `src` directory in each site's Tailwind v4
stylesheet so it generates the utilities for handoff elements.
The demo apps use this path relative to their stylesheet. [Tailwind source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files#explicitly-registering-sources)

```css
@source "../../../../packages/handoff/src";
```

Render `HandoffHead` once at the start of the root layout's body. It imports
the package stylesheet and uses `useServerInsertedHTML` to emit one native
inline script per document. The parser registers the custom elements before
reaching the header. Client remounts reuse the installed runtime.
[HandoffHead](./src/handoff-head.tsx) · [HandoffBootstrap](./src/handoff-bootstrap.tsx)

```tsx
import HandoffHead from "@packages/handoff/handoff-head";
import type React from "react";

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <HandoffHead />
        {props.children}
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
```

Give each participant an explicit ID, unique on the page, and reuse that
`data-handoff-id` for the corresponding element on the other sites. For
example, Whiskey and Victor each render their own site name as
`header-site-name`. Clicking a `HandoffLink` sends measurements for all
eligible elements on the source page.

```tsx
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";

export default function Header() {
  return (
    <>
      <header>
        <HandoffElement
          axis="inline"
          data-handoff-id="header-site-name"
          transferAll
        >
          Whiskey
        </HandoffElement>
      </header>
      <nav aria-label="Sites">
        <HandoffElement
          axis="block"
          className="flex items-center *:flex *:items-center"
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
      </nav>
    </>
  );
}
export type Header = typeof Header;
```

## Choosing what to transfer

`HandoffElement` renders a customized span. Its required `axis` prop declares inline-level or block-level participation. Use the same axis for the same ID on both pages. A block participant can still lay out its children with flex or grid. HandoffLink labels use the inline axis.
`HandoffElement` accepts `children`, a required
`data-handoff-id`, optional `className` and `aria-label` props, and the transfer options below.
`HandoffLink` takes `children`, `data-handoff-id`, the transfer options, and a
required string `href`. It applies its optional `className` and `aria-current`
to the anchor and wraps its label in a `HandoffElement` span. [HandoffElement](./src/handoff-element.tsx) · [HandoffLink](./src/handoff-link.tsx)

- Omit both transfer props to send viewport bounds and nonblank `textContent`.
- Pass a `transfer` object to select individual fields. For example,
  `transfer={{ bounds: true, fontSize: true }}` sends geometry and computed
  font size. A field is sent only when selected. An empty `transfer={{}}`
  makes the element receive-only.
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
`{"bounds":{"bottom":56,"left":24,"right":144,"top":16},"styles":{"fontSize":"20px"},"text":"Whiskey"}`.
With at least one measurement, the payload replaces the link's original
fragment. With none, the link keeps its original URL. Before either path calls
`location.assign()`, the sender clears its own handoff fragment with
`history.replaceState()`, preserving the rest of the current history entry.

At startup the destination reads and immediately removes the handoff fragment
with `history.replaceState()`, then parses the captured entries into a map keyed
by ID. When the page is hidden for navigation, it clears pending arrival
measurements and temporary transition visuals so Back and Forward can restore
the live page from cache. The parser also accepts
bounds-only JSON and the older `top,left,bottom,right` coordinate string.
[Navigation runtime](./src/initialize-handoff.ts)

## What animates on arrival

Each arriving `HandoffElement` looks up its own ID in the captured measurements. If the
entry matches its axis, or comes from an older sender that omitted the axis,
the span starts its own view transition as soon as its content is measurable.
The Sites bar animates its border between the old and new rectangles.
Its background stays behind its three labels, each with its own transition.

The old appearance uses the transferred position, size, text, and typography
when supplied. For example, navigating from Whiskey to Victor lets the
site name start as “Whiskey” in its source font and position. The span’s
update callback reveals its live “Victor” label at the destination position
and in the destination font. Unmatched non-menu spans and spans with an axis
mismatch show their live content immediately.

On a handoff, each destination-only header menu trigger starts its own
transition as it connects. It stays invisible for 500 ms, then fades in
linearly over the shared transition duration.

Once the browser finishes parsing the destination markup, each source-only
entry with bounds and nonblank text appears at its outgoing position with
its transferred typography and immediately fades out over 200 ms. Outgoing
menu labels and their chevrons fade together.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800`.
Direct visits show the ordinary page immediately. The animation requires
customized built-in elements and `Element.startViewTransition()`. Browsers
without those capabilities still display the destination page. [Transition styles](./src/view-transitions.css) · [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)
