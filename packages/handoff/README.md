# Handoff

`@packages/handoff` provides shared-element movement for full-page
navigation between cooperating sites. Each site installs its own runtime. The
source passes element bounds and styles in the destination URL fragment.
Matching destination elements use element-scoped view transitions to move
from those incoming styles to their normal appearance.

## Usage

Render `HandoffHead` once inside the root layout's `<body>` on every participating
site. It imports the package stylesheet and initializes the runtime before
React registers elements.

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

Use `HandoffElement` for content that should move between pages and `HandoffLink`
to start navigation.

```tsx
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";

export default function Header() {
  return (
    <header>
      <HandoffElement data-handoff-id="header-logo">Whiskey</HandoffElement>
      <HandoffLink
        data-handoff-id="site-nav-link-victor"
        href="https://victor.localhost/"
      >
        Victor
      </HandoffLink>
    </header>
  );
}
export type Header = typeof Header;
```

## Components

- [`HandoffHead`](./src/handoff-head.tsx), imported from `@packages/handoff/handoff-head`:
  - Accepts no props.
  - Installs the runtime through an inline script and imports the stylesheet.
- [`HandoffElement`](./src/handoff-element.tsx), imported from
  `@packages/handoff/handoff-element`:
  - Requires `children` and an app-supplied `data-handoff-id`.
  - Renders a `<span is="handoff-element">` and accepts `className`.
  - Use the same ID for corresponding elements on the source and destination.
    Keep it unique within each handoff, such as `header-logo` or
    `site-nav-link-victor`.
  - With a matching incoming ID, the element records `oldStyles` and
    `newStyles` on the DOM element before starting its transition.
- [`HandoffLink`](./src/handoff-link.tsx), imported from `@packages/handoff/handoff-link`:
  - Requires `children`, a string `href`, and an app-supplied `data-handoff-id`.
  - Accepts `className` and `aria-current`.
  - Wraps its children in a `<span is="handoff-element">` with the supplied
    `data-handoff-id`.
  - When links share a label ID, the clicked link supplies its label's rectangle.
  - Renders an `<a is="handoff-link">` with native click and touch event listeners.

## Navigation sequence

1. The source measures registered elements with `getBoundingClientRect()`, storing
   each key's viewport-relative `top`, `left`, `bottom`, and `right` in a
   `bounds` object. Disconnected
   elements are excluded. If registered elements are nested, only the innermost
   registered elements participate.
   The configured transfer flags also select text and computed typography.
2. The link writes those measurements into a fragment beginning with
   `#__::handoff::`. Each entry uses a URL-encoded ID followed by `=` and
   URL-encoded JSON, such as `{"bounds":{"bottom":56,"left":24,"right":144,"top":16}}`
   before encoding. The link joins entries with
   `|`. When measurements exist, this replaces the destination's original
   fragment.
3. The link loads the destination document with `location.assign()`.
4. The destination script parses the handoff fragment into memory at startup,
   then removes it from the current URL. As each handoff element connects, it
   looks up its `data-handoff-id` in the saved measurements. The runtime captures
   the normal bounds and computed styles of all pending elements before changing
   their layout.
5. Matching elements apply the incoming typography before
   calling `Element.startViewTransition()`. The update callback restores the
   element's normal styles. When the entry includes bounds, the scoped
   snapshot moves from the incoming viewport rectangle to the normal position.
   Browsers without the scoped API and visitors who prefer reduced motion see
   the normal destination layout immediately.

## Native transitions and runtime behavior

The [stylesheet](./src/handoff-styles.css) opts into eligible native navigation
transitions with `@view-transition { navigation: auto; }`. For arrivals with
transferred styles, each matching element is its own transition scope.
