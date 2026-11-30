# Handoff

`@packages/handoff` animates elements across full-page navigations between
cooperating sites, including sites on unrelated domains. The source sends
measurements in the destination URL fragment. The destination animates its own
matching elements. In the demo, it also fades out the departing menu triggers and fades in the arriving triggers.

## Usage

Register the handoff package's `src` directory in each site's Tailwind v4
stylesheet so it generates the utilities for handoff elements and temporary
previews. The demo apps use this path relative to their stylesheet.

```css
@source "../../../../packages/handoff/src";
```

Render `HandoffHead` once at the start of the root layout's body. It imports
the package stylesheet and uses `useServerInsertedHTML` to emit one native
inline script per document. The parser registers the custom elements before
reaching the header. Client remounts reuse the installed runtime.
[HandoffHead](./src/handoff-head.tsx) · [HandoffBootstrap](./src/handoff-bootstrap.tsx)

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
          className="flex"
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
fragment. With none, the link keeps its original URL. Before either path calls
`location.assign()`, the sender clears its own handoff fragment with
`history.replaceState()`, preserving the rest of the current history entry.

At startup the destination reads the entries into a map keyed by ID and leaves
the handoff fragment in the URL. The parser also accepts
bounds-only JSON and the older `top,left,bottom,right` coordinate string.
[Navigation runtime](./src/initialize-handoff.ts)

## What animates on arrival

Use `data-handoff-scope` on an ancestor to group participants into one element-scoped transition. In the demo, the shared header is the scope for the hexagon and site name. The native Sites navigation is the `flow-root` scope for its resizing span and three labels. Both scope elements use `suppressHydrationWarning` because the runtime sets temporary attributes before React hydrates them. Without an explicit scope, the runtime looks above the outermost registered ancestor for a parent whose display is neither `inline` nor `contents`.

- **Matched elements.** The runtime measures the destination boxes before changing layout and applies `view-transition-name: match-element` to each matched node. It stages the incoming size, position, and typography, reserving each leaf’s destination space with margins. The scope calls `Element.startViewTransition()` once for the batch. Its update callback restores the destination styles. The browser animates each named group from the staged appearance to the destination appearance. Both snapshots contain the destination children, so Whiskey → Victor shows “Victor” in both. A fragmented inline label keeps its line breaks and uses only the incoming position.
- **Resizing navigation.** Make the bounds-only navigation the sole direct child of its scope, with registered labels inside it. The navigation and each label get separate snapshot groups. The live nav takes its destination size in the update callback. The scope’s transparent `::before` pseudo-element supplies the two wrapper heights. Its snapshot group, `handoff-flow-size`, animates in normal flow so the content below tracks the visible bottom border.
- **Source-only ID.** An entry with bounds and nonblank text becomes a temporary, `aria-hidden` preview at the incoming rectangle, styled with the transferred typography. For a `header-menu-<site>-<menu>` ID, the demo’s menu stylesheet draws the same chevron beside the preview text as it does on the live trigger. The preview fades out in its own element-scoped transition. It is removed when the transition finishes or fails. A late match or `pagehide` cancels and removes it.
- **Destination-only ID.** On a valid handoff, a registered participant whose ID is absent from the payload fades in at its final position within its element-scoped transition. The demo’s three menu triggers use site-specific IDs and `transferAll`, so they enter this way on every site switch. Base UI handles their popups and items. Direct visits show all participants immediately. A destination-only participant added after `DOMContentLoaded` also appears immediately.

Pending participants retain their layout boxes. Place a hidden `<span is="handoff-ready">` immediately after each scope. Its connection starts that scope’s transition as soon as its markup is complete. At `DOMContentLoaded`, any pending scopes without a marker start and source-only previews begin fading. If preparation exceeds 250 ms or a `pagehide` interrupts it,
the runtime reveals the wrappers and discards the pending arrival. Later
children appear in their normal positions.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800`.
All animations use `Element.startViewTransition()`. Browsers without this API
show the ordinary destination page. [Transition styles](./src/view-transitions.css) · [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)
