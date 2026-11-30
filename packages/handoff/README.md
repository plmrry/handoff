# Handoff

`@packages/handoff` carries element measurements in the URL fragment on a
same-tab navigation between cooperating sites. On the first click, the
destination has what it needs to animate its own elements from the source
positions. The demo uses three local HTTPS hosts. A first visit between
unrelated production domains is a separate verification step. [Cross-domain data plan](../../.planning/cross-domain-data.md)

## Usage

Register the handoff package's `src` directory in each site's Tailwind v4
stylesheet so it generates the utilities for handoff elements and temporary
previews. The demo apps use this path relative to their stylesheet. [Tailwind source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files#explicitly-registering-sources)

```css
@source "../../../../packages/handoff/src";
```

Render `HandoffHead` once at the start of the root layout's body. It imports
the package stylesheet and uses `useServerInsertedHTML` to emit one native
inline script per document. The parser registers the custom elements before
reaching the header. Client remounts reuse the installed runtime.
[HandoffHead](./src/handoff-head.tsx) · [HandoffBootstrap](./src/handoff-bootstrap.tsx)

The required `urls` array controls prerender hints. A nonempty array emits
an immediate prerender rule for `a[data-handoff-link]` anchors whose `href`
matches a supplied URL. Pass `urls={[]}` to use the handoff without a hint.
The demo layouts pass all three site URLs.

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
      <header data-handoff-scope suppressHydrationWarning>
        <HandoffElement data-handoff-id="header-site-name" transferAll>
          Whiskey
        </HandoffElement>
      </header>
      <span hidden is="handoff-ready" />
      <nav
        aria-label="Sites"
        className="flow-root"
        data-handoff-scope
        suppressHydrationWarning
      >
        <HandoffElement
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
      <span hidden is="handoff-ready" />
    </>
  );
}
export type Header = typeof Header;
```

## Choosing what to transfer

`HandoffElement` renders a customized span. The Sites navigation uses a native
`nav` as the transition scope and a flex handoff span for the resizing bar.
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
`{"bounds":{"bottom":56,"left":24,"right":144,"top":16},"text":"Whiskey","fontSize":"20px"}`.
With at least one measurement, the payload replaces the link's original
fragment. With none, the link keeps its original URL. Before either path calls
`location.assign()`, the sender clears its own handoff fragment with
`history.replaceState()`, preserving the rest of the current history entry.

At startup the destination reads the entries into a map keyed by ID and leaves
the handoff fragment in the URL. The parser also accepts
bounds-only JSON and the older `top,left,bottom,right` coordinate string.
[Navigation runtime](./src/initialize-handoff.ts)

## What animates on arrival

Use `data-handoff-scope` on an ancestor to group participants. The nearest scope calls `Element.startViewTransition()` once for its pending batch. In the demo, the shared header groups the hexagon, site name, and arriving menu triggers. The native Sites navigation groups the resizing span and its three labels. Both scope elements use `suppressHydrationWarning` because the runtime sets temporary attributes before React hydrates them. Without an explicit scope, the runtime looks above the outermost participating element for a parent whose display is neither `inline` nor `contents`.

- **Matched elements.** The runtime measures the destination boxes in a scope before staging its participants. For a match with bounds or typography, it assigns `view-transition-name: match-element`, applies the incoming fields, and restores the destination styles in the update callback. Both snapshots contain the destination children, so the site name on Whiskey → Victor reads “Victor” throughout. A text-only match appears immediately. A fragmented inline label keeps its destination line breaks and typography and uses only the incoming position.
- **Resizing navigation.** Make the bounds-only bar the sole direct child of a `flow-root` scope, with registered labels inside the bar. The bar and each label get separate snapshot groups. The bar returns to its destination size in the update callback. The scope’s transparent `::before` pseudo-element captures its two heights. Its snapshot group, `handoff-flow-size`, animates in normal flow so the content below follows the moving bottom border.
- **Destination-only ID.** On a handoff, a participant whose ID is absent from the payload stays hidden during the scope’s old capture. In the update callback it becomes visible and gets its own named group, which fades in at its final position. The demo’s three arriving menu triggers enter with the header’s transition. Each trigger has a site-specific ID and uses `transferAll`. Its Base UI popup and items render in a portal outside the handoff.
- **Source-only ID.** If an ID is still missing from the destination at `DOMContentLoaded`, its incoming bounds and nonblank text can create a temporary, `aria-hidden` preview. The runtime positions the preview at the incoming rectangle, applies any transferred typography, and fades the label out in the preview’s own element-scoped transition. The demo’s menu stylesheet draws the live trigger’s chevron on `header-menu-<site>-<menu>` previews, so it fades with the label. Completion, failure, a late match, or `pagehide` removes the preview. [Menu styles](../header/menu.css)

Place a hidden `<span is="handoff-ready">` immediately after each scope.
When the marker connects, it starts the previous sibling’s pending batch.
Until then, pending participants stay hidden but retain their layout boxes.
At `DOMContentLoaded`, the runtime starts any remaining scopes, checks for
source-only previews, and stops accepting destination-only entrances. A
destination-only element added later appears immediately. A late match can
still use its incoming bounds or typography. If `pagehide` interrupts
preparation, the runtime reveals pending participants and discards that arrival.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800`.
Direct visits show the ordinary page immediately. The animation requires
customized built-in elements and `Element.startViewTransition()`. Browsers
without those capabilities still display the destination page. [Transition styles](./src/view-transitions.css) · [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)
