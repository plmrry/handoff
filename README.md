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

Open [**Uniform**](https://handoff-uniform.garden), then click **Victor**. Watch the logo slide into place, the site name change from Uniform to Victor, and one set of menu labels fade into the next.

Try [**Whiskey**](https://handoff-whiskey.garden) for a third layout. Click **𓂩HANDOFF𓂩** to return to the project home.

You should see ~buttery~ ~mostly~ kind-of smooth transitions as you navigate between the different domains.

> [!NOTE]
> Yes, there's still a bit of jitter, I know.

## How Does it Work?

To be honest: it's [one enormous pile of URL Fragment.](https://tenor.com/view/shit-pile-of-shit-jurassic-park-jeff-goldblum-dung-gif-5688290)

1. **Measure the old page.** When you click a Handoff link, the outgoing page records where each participating element sits in the viewport and how big it is. The Sites bar sends its bounds so it can resize between layouts. The site name and navigation labels also send text and typography so the starting frame can use the old page’s words and type.

   The two sites use matching IDs, such as `header-logo`, so the destination knows which measurements belong to which element.

2. **Send those measurements in the link.** The outgoing page appends them to the destination URL Fragment after `#:!!!:𓂩` — this acts as a unique marker for Handoff data, similar to [the `:~:` Text Fragment directive used for arbitrary text highlighting](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment/Text_fragments#:~:text=otherwise%20known,directive) recently added to modern browsers.

   Why the Fragment? It's one of the only ways to transmit data across domains, **without needing any server participation** or shared storage.

   The destination reads the fragment as it loads and leaves it in the address bar. The next Handoff link sends a fresh set of measurements to the next site. Everything it needs travels with the link, so this can work on your first visit without shared storage or a separate server request for the measurements.

3. **Recreate the starting frame and animate.** The destination uses the measurements to make each matching element briefly look like it did on the old page. Both snapshots happen on the destination page. In browsers with [element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped), each element animates into place when it’s ready. In browsers that only support document-level view transitions, the destination waits for the markup and animates the pieces together in one transition.

   Elements that don't match ("exiting" or "entering") are faded out or faded in, similar to the View Transition browser defaults.

If you prefer reduced motion or your browser doesn’t support either kind of view transition, the links take you straight to the next site without an animation.

## What About the Back Button?

Handoff _does not_ work when you click the "Back" button in your browser.

Why? Due to the nature of how the [Back/Forward Cache (a.k.a. bfcache)](https://developer.mozilla.org/en-US/docs/Glossary/bfcache) works, it is **essentially impossible** for a cross-origin site to "transmit" data to a page you are going back to, without server-side coordination. Handoff works without any server-side coordination, aside from shared element IDs.

# 𓂩 Handoff 𓂩

Is this extremely hacky? Yes.

Does it work well? Kind of.

[https://github.com/plmrry/handoff](https://github.com/plmrry/handoff)

© [Paul Murray](https://paulmurray.lol) 2026
