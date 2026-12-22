# 𓂩 Handoff 𓂩

_Cross-Domain View Transitions_

[View the Demo](https://handoff.garden)

The advent of [View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions) has brought native cross-document transitions to the browser, which is great.

However, view transitions are [strictly same-origin](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#:~:text=currently%20mpa-,view,documents).

Enter: 𓂩 Handoff 𓂩

This is an ⚠️ **extremely hacky demo** ⚠️ of what "cross-domain view transitions" might look like.

The Handoff demo site spans **four separate domains**:

- https://handoff.garden
- https://handoff-uniform.garden
- https://handoff-victor.garden
- https://handoff-whiskey.garden

Handoff allows these sites to transition elements when you navigate between them, despite them living on completely separate domains.

Native View Transitions as they exist today do not support cross-domain transitions.

Handoff aims to bridge that gap.

## Try it

Open [**handoff.garden**](https://handoff.garden) and follow the big link on each page. The tour visits all four domains, and each one explains a step of the trick. The green map shows the measurements the previous site sent, read straight from the page’s URL.

Too quick to follow? Choose **Try it in slow motion** and hop again.

You should see ~buttery~ ~mostly~ kind-of smooth transitions as you navigate between the different domains.

> [!NOTE]
> Yes, there's still a bit of jitter, I know.

## Demo Mode

The **DEMO MODE** select in the header lets you try the same trip in different ways. Pick a mode, then use the site links to hop between domains. The links keep you in that mode.

- **Tour** is where every site opens. It explains Handoff one domain at a time.
- **Slow-mo** is the tour with transitions that take 4 seconds.
- **Snappy** starts with three paragraphs of lorem ipsum in a centered column. Each paragraph makes the handoff independently.
- **Boxes** gives you shapes to follow. Watch the box labeled “branding” as you go from Uniform to Victor. It changes position, size, and color while boxes unique to each site fade in or out.
- **Heavy** brings the whole page into play. The oversized heading, message, signal flag, and caption all change together. Its transitions run at 800 ms, twice as long as the 400 ms transitions in Snappy and Boxes.

## How Does it Work?

To be honest: it's [one enormous pile of URL Fragment.](https://tenor.com/view/shit-pile-of-shit-jurassic-park-jeff-goldblum-dung-gif-5688290)

1. **Measure the old page.** When you click a Handoff link, the outgoing page records where each participating element sits in the viewport and how big it is. The Sites bar sends its bounds so it can resize between layouts. The site name and navigation labels also send text and typography so the starting frame can use the old page’s words and type.

   The two sites use matching IDs, such as `header-logo`, so the destination knows which measurements belong to which element.

2. **Send those measurements in the link.** The outgoing page appends them to the destination URL Fragment after `#:!!!:𓂩` — this acts as a unique marker for Handoff data, similar to [the `:~:` Text Fragment directive used for arbitrary text highlighting](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment/Text_fragments#:~:text=otherwise%20known,directive) recently added to modern browsers.

   Why the Fragment? It's one of the only ways to transmit data across domains, **without needing any server participation** or shared storage.

   The destination reads the fragment as it loads and leaves it in the address bar. The next Handoff link sends a fresh set of measurements to the next site. Everything it needs travels with the link, so this can work on your first visit without shared storage or a separate server request for the measurements.

   In browsers with [speculation rules](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API), hovering or touching the link also starts fetching the next page, so there’s less of a gap after the click.

3. **Recreate the starting frame and animate.** The destination uses the measurements to make each matching element briefly look like it did on the old page. Both snapshots happen on the destination page. Once the markup is ready, the destination starts one document-level view transition. Each participant gets its own name so the logo, labels, and navigation bar can move independently.

   The starting frame is a still image, so the old site’s fonts have to be ready before it’s taken. The destination starts loading them as soon as it reads the measurements, and waits up to 300 ms.

   Elements that don't match ("exiting" or "entering") are faded out or faded in, similar to the View Transition browser defaults.

If you prefer reduced motion or your browser doesn’t support either kind of view transition, the links take you straight to the next site without an animation.

## What About the Back Button?

Handoff _does not_ work when you click the "Back" button in your browser.

Why? Due to the nature of how the [Back/Forward Cache (a.k.a. bfcache)](https://developer.mozilla.org/en-US/docs/Glossary/bfcache) works, it is **essentially impossible** for a cross-origin site to "transmit" data to a page you are going back to, without server-side coordination. Handoff works without any server-side coordination, aside from shared element IDs.

## Details: The Hash Codec

Here’s what a handoff to `/boxes#board` could put in the address bar. It carries two elements and remembers which anchor the link originally pointed to.

```text
#:!!!:%F0%93%82%A9&____header-logo&bounds:12.3,80,48,48&artwork:hexagon&____header-site-name&text:Uniform&fontSize:17.6px&axis:inline&scrollTo:board:0,64
```

- **Find the elements.** The browser writes the 𓂩 in `#:!!!:𓂩` as `%F0%93%82%A9`. The codec recognizes either spelling. Each `&____<id>&` starts an element, and the `name:value` fields that follow belong to it until the next ID or the final `scrollTo`. IDs and string values are percent-encoded individually. A label like `A & B` becomes `text:A%20%26%20B`, so its ampersand survives as text. The reader splits the fields first and only decodes pieces that contain `%`.
- **Place the old frame.** `bounds` carries `x,y,width,height` in CSS pixels measured from the document origin. The logo above sat 80 pixels down the page. Since the source page was scrolled down 64 pixels, the visitor saw it 16 pixels below the top of the viewport. The final `scrollTo:board:0,64` gives the receiver both the destination anchor and the source scroll offsets. A partially clipped element can also send `clipX:left,right`, the amount hidden on each side.
- **Rebuild the appearance.** An element can send just bounds, just text, or selected style fields such as `fontSize`, `color`, and `boxShadow`. Here, `artwork:hexagon` tells the destination to use its own copy of the hexagon. `axis` records the element’s `inline` or `block` axis. `box:1` lets a box that disappears on the next page fade out even if it has no text.
- **Keep the fragment small.** The writer rounds geometry, scroll offsets, and individual CSS `px` lengths to the nearest tenth. For example, `1.875px 5.125%` becomes `1.9px 5.125%`, and whole pixels have no trailing `.0`. The writer keeps the first two `fontFamily` entries, respecting quoted and escaped commas. A stack like `"Example, Display", Arial, sans-serif` arrives as `"Example, Display", Arial`.

The writer caches encoded style values for one handoff, with a separate cache for font families because their shortening rules differ. Ten labels with the same font stack each carry their own copy of the field, but the writer only shortens and escapes that stack once. Hovering a link lets the runtime prepare the entire destination URL ahead of the click. If the measurements go stale, the click takes fresh ones.

On arrival, the reader builds a map keyed by handoff ID. It ignores unknown fields and skips records with invalid bounds or an unrecognized axis, then resumes at the next ID. An ordinary anchor yields an empty map. [Codec source](https://github.com/plmrry/handoff/blob/main/packages/handoff-hash-codec/index.ts) · [Round-trip tests](https://github.com/plmrry/handoff/blob/main/packages/handoff-hash-codec/index.test.ts)

<!-- FOOTER -->

# 𓂩 Handoff 𓂩

Is this extremely hacky? Yes.

Does it work well? Kind of.

[https://github.com/plmrry/handoff](https://github.com/plmrry/handoff)

© [Paul Murray](https://paulmurray.lol) 2026
