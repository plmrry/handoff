# Handoff

`@package/handoff` provides shared-element movement and exit fades for full-page
navigation between cooperating sites. Each site installs its own runtime. The
source passes element rectangles in the destination URL fragment, and the
destination uses its own content to animate from those rectangles into its normal
layout.

## Usage

Render `HandoffHead` once inside the root layout's `<head>` on every participating
site. It imports the package stylesheet and installs `window.handoff` before
React registers elements.

```tsx
import HandoffHead from "@package/handoff";
import type React from "react";

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HandoffHead />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
```

Use `HandoffElement` for content that should move between pages, `HandoffExit` for
content that should fade before leaving, and `HandoffLink` to start navigation.

```tsx
import HandoffElement from "@package/handoff/element";
import HandoffExit from "@package/handoff/exit";
import HandoffLink from "@package/handoff/link";

export default function Header() {
  return (
    <header>
      <HandoffElement viewTransitionName="header-logo">Whiskey</HandoffElement>
      <HandoffExit>
        <nav aria-label="Radio menu">Radio controls</nav>
      </HandoffExit>
      <HandoffLink
        handoff
        href="https://victor.localhost/"
        viewTransitionName="Victor"
      >
        Victor
      </HandoffLink>
    </header>
  );
}
export type Header = typeof Header;
```

## Components

- [`HandoffHead`](./handoff-head.tsx), imported from `@package/handoff`:
  - Accepts no props.
  - Installs the runtime through an inline script and imports the stylesheet.
  - Defines the demo's `native-transition-status` custom element, which reports
    whether the browser supplied a view transition through `pagereveal`.
- [`HandoffElement`](./handoff-element.tsx), imported from
  `@package/handoff/element`:
  - Requires `children` and `viewTransitionName`.
  - Accepts `as` (`"div"` or `"span"`, defaulting to `"div"`) and `className`.
  - Registers its DOM element through a React callback ref and unregisters it when
    the ref is detached.
  - Use the same `viewTransitionName` on the source and destination to pair
    elements. It is both the registry key and the CSS name for native view
    transitions. Use a valid CSS custom identifier that is unique on each page,
    such as `header-logo` or `Victor`.
  - During a handoff, the runtime temporarily assigns generated snapshot names.
- [`HandoffExit`](./handoff-exit.tsx), imported from `@package/handoff/exit`:
  - Requires only `children`.
  - Renders a `display: contents` wrapper so its children retain their layout in
    the parent.
  - Fades each direct DOM child with a rendered box to opacity zero over 240 ms
    before handoff navigation proceeds. A child's descendants fade with it.
  - Wrap text in an element if it should participate. Bare text nodes and children
    without rendered boxes are not selected for a fade.
  - Adds no shared-element registration, coordinates, or arrival animation.
    Shared elements explicitly nested inside it retain their own registration.
- [`HandoffLink`](./handoff-link.tsx), imported from `@package/handoff/link`:
  - Requires `children`, a string `href`, and `viewTransitionName`.
  - Accepts `handoff`, `className`, and `aria-current`.
  - Enable interception with `handoff={true}`. Without it, the component retains
    ordinary Next.js Link navigation.
  - Automatically wraps its children in a span registered under the required
    `viewTransitionName`, with that CSS name applied only to the span. Registration
    also happens when `handoff` is disabled. There is no fallback to `href`.
  - Handles ordinary primary clicks and single-finger touch starts. Modified
    clicks and non-primary mouse clicks are not intercepted.
  - Measures all registered participants, waits for exit fades, and navigates
    with `location.assign()`. Exit fades work without shared-element measurements.

## Navigation sequence

1. The source measures registered elements with `getBoundingClientRect()`, storing
   each key's viewport-relative `left`, `top`, `width`, and `height`. Disconnected
   elements are excluded. If registered elements are nested, only the innermost
   registered elements participate.
2. The link writes those measurements into a fragment beginning with
   `#__::handoff::&`. When measurements exist, this replaces the destination's
   original fragment. The link blocks duplicate activations while navigation is
   pending.
3. Visible direct children of `HandoffExit` wrappers fade out. Navigation waits for
   the exit transition to finish, then loads the destination document.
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

The [stylesheet](./handoff-styles.css) also opts into eligible native navigation
transitions with `@view-transition { navigation: auto; }`. Elements with a stable
`viewTransitionName` can participate in those transitions. This is separate from
the custom fragment-based handoff; a native status of `No` does not indicate that
the custom handoff failed.

The custom animation calls `document.startViewTransition()` and uses constructable
stylesheets directly, without browser compatibility detection or an optional
runtime fallback. `HandoffHead` must be installed before elements register.
Arrival runs for fresh document navigations with valid incoming
measurements, rather than reloads or history navigations. Animation is suppressed
while prerendering, when the document is hidden, or while leaving. Transition
errors trigger cleanup; an exit transition error still allows navigation.

The package also exports the initializer through `@package/handoff/handoff`, the
fragment prefix through `@package/handoff/constants`, and its stylesheet through
`@package/handoff/styles.css`. The callback-ref hook is internal. There is no public
arrival-fade component; the runtime's arrival-fade attribute handling is separate
from `HandoffExit`.
