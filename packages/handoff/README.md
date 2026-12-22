# 𓂩 Handoff

𓂩 𓂩 𓂩 𓂩 𓂩 𓂩 𓂩

`@packages/handoff` carries element measurements after `#:!!!:𓂩` in the URL fragment on a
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

Render `HandoffHead` once at the start of the root layout's body and pass the
app's hash codec through its `codec` prop. It imports
the package stylesheet and uses `useServerInsertedHTML` to emit one native
inline script per document. The parser runs the initializer before reaching
the header. Client remounts reuse the installed runtime.
[HandoffHead](./src/handoff-head.tsx) · [HandoffHeadClient](./src/handoff-head-client.tsx)

For streamed pages, set `waitFor` to the ID of a marker placed after the last
participant. On an incoming handoff, the initializer adds a render-blocking
`rel="expect"` link for that marker. This gives the destination time to
scroll and stage the transferred elements before its first paint. The demos
use `demo-page-ready` after the page content and scroll to the `boxes` section
when the payload includes that target. Direct visits render normally. [HTML render-blocking links](https://html.spec.whatwg.org/multipage/links.html#link-type-expect)

```tsx
import type React from "react";
import * as handoffHashCodec from "@packages/handoff-hash-codec";
import HandoffHead from "@packages/handoff/handoff-head";

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <HandoffHead codec={handoffHashCodec} />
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

`HandoffElement` renders an autonomous `<handoff-element>` with a `<handoff-surface>` child for the outgoing appearance. Its required `axis` prop declares inline-level or block-level participation. Use the same axis for the same ID on both pages. A block participant can still lay out its children with flex or grid. HandoffLink labels use the inline axis.
`HandoffElement` accepts `children`, a required
`data-handoff-id`, optional `className`, `style`, and `aria-label` props, and the transfer options below.
`HandoffLink` renders a native `<a>` with `children` and a string `href`. Give it a `data-handoff-id`
and transfer options to animate its own label as well. Its optional `className`
and `aria-current` apply to the anchor. [HandoffElement](./src/handoff-element.tsx) · [HandoffLink](./src/handoff-link.tsx)

- 𓂩 Omit both transfer props to send the document-relative rectangle and nonblank text.
- 𓂩 Pass a `transfer` object to select individual fields. For example,
  `transfer={{ bounds: true, fontSize: true }}` sends geometry and computed
  font size. A field is sent only when selected. An empty `transfer={{}}`
  makes the element receive-only.
- 𓂩 Pass `transferAll` to send bounds, nonblank text, and all supported computed
  styles, including typography, text decoration, background color, corner radius,
  shadow, opacity, and outline. A child marked `data-handoff-label` supplies
  the label's typography, decoration, and `labelColor`. To carry the source’s CSS
  `text-wrap` setting, use `transfer={{ textWrap: true }}` or `transferAll`. [Style field names](../handoff-hash-codec/index.ts)
- 𓂩 For artwork, give each site the same named `variants` and set `artwork.current`
  to its local design. The signal flags use `transfer={{ artwork: true, bounds: true }}`
  to send the departing design's key and rectangle. The destination renders
  that variant for the old frame and its own for the new frame. A site can
  omit `current` to display text and still receive artwork, as the hero
  messages do for Whiskey's Morse signal. [Signal flags](../signal-flag/index.tsx)
- 𓂩 Mark a box with `data-handoff-box` to fade it in or out when only one site
  renders its ID. The three demo boards reuse `branding`, `blog`, and `contact`
  and give each decorative box a site-specific ID.

## Fragment format and navigation

Hovering a same-tab handoff link prepares its destination URL by measuring
connected participants and encoding the fragment. The runtime keeps one
prepared URL while the pointer is over the link. A click reuses it if the
destination and measurements are still current. Scrolling, resizing, DOM
mutations, and resource loads invalidate it. A click without a prepared URL
measures and encodes immediately, including on touch and keyboard activation.
When participants are nested, it measures the innermost ones. A containing
element also contributes its own entry when explicitly configured with
`transfer={{ bounds: true }}` and no text or typography fields enabled. Other
ancestors of eligible participants are skipped. If another link
shares the clicked label's ID, the clicked link supplies the measurement.
The sender adds the window's scroll offset to each bounding rectangle's
top-left corner. Width and height must both be positive.

Place `data-handoff-clip-x` on a horizontal scroll container to capture the
visible portion of its participants. The sender skips participants fully outside
the scrollport. For a partially visible participant, `&clipX:<left>,<right>`
records how many CSS pixels the scrollport clips from each side of its original
rectangle. The receiver uses those insets when drawing the outgoing appearance.

The fragment starts with `#:!!!:𓂩`. Handoff’s mark is 𓂩, Unicode U+130A9
(EGYPTIAN HIEROGLYPH D047). The browser serializes it as `%F0%93%82%A9`,
so `URL.hash` starts with `#:!!!:%F0%93%82%A9`.
Each participant starts with `&____<id>&` followed by its fields, separated
by `&`. The optional `bounds:<x>,<y>,<width>,<height>` field uses
document-relative coordinates. The encoder rounds geometry, clipping, scroll
offsets, and CSS pixel lengths to the nearest tenth, omitting trailing zeros.
It keeps the first two families in a `fontFamily` list, preserving quoted or
escaped commas inside names. IDs, text, and style values are URL-encoded.

```text
#:!!!:𓂩&____branding&bounds:120.4,640,160,96&text:branding&fontSize:28px&axis:block&box:1&____sites-nav&bounds:0,64,1280,48&axis:block
```

For a link to an element ID, the sender appends
`&scrollTo:<id>:<sourceScrollX>,<sourceScrollY>`. A link to `/boxes#boxes`
targets the box board. The receiver scrolls the destination board
into view before starting the animations. It uses the scroll offsets to place
each source snapshot where it appeared in the departing viewport. The full
handoff fragment, including the scroll target, stays in the address bar.

Preparing a URL also adds a speculation rule that prefetches it. Chromium
compares the whole URL, fragment included, so the rule names the prepared
destination and not the link's `href`. A touch has no hover, so pressing a
link prefetches its destination. Browsers without speculation rules skip this
step. [Speculation Rules API](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)

On the next handoff, the sender writes fresh measurements into the next
destination URL. With no measurements, the link keeps its original URL.
The departing page keeps its fragment in browser history. An ordinary
in-page anchor can still change the current fragment.

At startup the destination reads the fragment and parses its entries into a
map keyed by ID. When the page is hidden for navigation, it clears pending arrival
measurements and temporary transition visuals so Back and Forward can restore
the live page from cache.
[Fragment codec](../handoff-hash-codec/index.ts) · [Navigation runtime](./src/initialize-handoff.ts)

## What animates on arrival

The destination matches each `HandoffElement` by ID and checks the incoming
axis when present. Any requested anchor scroll finishes before the animation.
The runtime waits for the destination markup, then calls
`document.startViewTransition()` once with a separate view-transition name for
each participant. The Sites bar animates its border behind the moving labels.
If the browser supports only `Element.startViewTransition()`, each participant
starts its own transition when its content is measurable.

The browser captures the old appearance as a still image, so a font that loads
later never shows up in it. The runtime starts loading the first transferred
font family of each text entry when it reads the fragment. After staging the
old appearance it waits for those fonts, for at most 300 ms, then starts the
transition.

The old appearance uses the transferred position, size, text, and typography
when supplied. For example, navigating from Whiskey to Victor lets the
site name start as “Whiskey” in its source font and position. The transition’s
update callback reveals its live “Victor” label at the destination position
and in the destination font. A matched box starts with its source rectangle
and selected styles. The element keeps the destination label and children for
the final appearance.

Destination-only boxes fade in. When the destination finishes parsing, each
source-only box fades out at its source rectangle, including decorative boxes
that have no text. An axis mismatch shows the live destination immediately.

On a handoff, each destination-only header menu trigger stays invisible for
500 ms, then fades in linearly over the shared transition duration.

Once the browser finishes parsing the destination markup, each source-only
entry with bounds and nonblank text appears at its outgoing position with
its transferred typography and immediately fades out over the shared duration.
Outgoing menu labels and their chevrons fade together.

The stylesheet sets the unitless `--view-transition-duration-ms` to `800`.
Direct visits show the ordinary page immediately. Handoff also skips the
animation when the visitor prefers reduced motion or neither transition API
is available. [Transition styles](./src/view-transitions.css) · [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped) · [Document.startViewTransition()](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
