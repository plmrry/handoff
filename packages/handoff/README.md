# Handoff

`@packages/handoff` provides shared-element movement for full-page
navigation between cooperating sites. Each site installs its own runtime. The
source passes element rectangles in the destination URL fragment, and the
destination uses its own content to animate from those rectangles into its normal
layout.

## Usage

Render `HandoffHead` once inside the root layout's `<body>` on every participating
site. It imports the package stylesheet and initializes the runtime before
React registers elements. The initializer prepends one `<handoff-element-old>`
to `<body>` for each valid rectangle in the incoming fragment.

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
        data-handoff-id="site-nav-link-Victor"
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
    `site-nav-link-Victor`.
  - During a handoff, the runtime temporarily assigns generated snapshot names.
- [`HandoffLink`](./src/handoff-link.tsx), imported from `@packages/handoff/handoff-link`:
  - Requires `children`, a string `href`, and an app-supplied `data-handoff-id`.
  - Accepts `className` and `aria-current`.
  - Wraps its children in a `<span is="handoff-element">` with the supplied
    `data-handoff-id`.
  - When links share a label ID, the clicked link supplies its label's rectangle.
  - Renders an `<a is="handoff-link">` with native click and touch event listeners.

## Navigation sequence

1. The source measures registered elements with `getBoundingClientRect()`, storing
   each key's viewport-relative `top`, `left`, `bottom`, and `right` in that order. Disconnected
   elements are excluded. If registered elements are nested, only the innermost
   registered elements participate.
2. The link writes those measurements into a fragment beginning with
   `#__::handoff::`. Each entry uses a URL-encoded ID and comma-separated
   coordinates, such as `header-logo=16,24,56,144`. The link joins entries with
   `|`. When measurements exist, this replaces the destination's original
   fragment. The link blocks duplicate activations while navigation is
   pending.
3. The link loads the destination document with `location.assign()`.
4. The destination's head script detects the measurements and initially hides
   shared elements. Arrival waits until the document can be revealed and at least
   one shared element has registered, then allows one animation frame for layout.
5. Matching destination elements receive temporary translation and scale values
   that place them in the source rectangles. The destination calls
   `document.startViewTransition()` and restores their normal styles inside its
   update callback. The browser animates between these two destination snapshots
   over 320 ms.
6. The runtime removes the handoff fragment with `history.replaceState()`, restores
   temporary styles, and removes its adopted stylesheet. Page departure cancels
   stale animation work; restoration from the back/forward cache clears pending
   state without replaying arrival.

The transferred data contains geometry. Both animation snapshots render the
destination's content, so different labels do not crossfade from the source's
actual text. Network loading occurs between departure and arrival, and the two
phases are separate transitions.

## Native transitions and runtime behavior

The [stylesheet](./src/handoff-styles.css) also opts into eligible native navigation
transitions with `@view-transition { navigation: auto; }`. Native transitions
use CSS `view-transition-name` for named participants.

The custom animation calls `document.startViewTransition()` and uses constructable
stylesheets directly, without browser compatibility detection or an optional
runtime fallback. `HandoffHead` must be installed before elements register.
Arrival runs for fresh document navigations with valid incoming
measurements, rather than reloads or history navigations. Animation is suppressed
while prerendering, when the document is hidden, or while leaving. Transition
errors trigger cleanup.

The initializer and stylesheet load through `HandoffHead`.
