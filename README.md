# 𓂩 Handoff 𓂩

_Cross-Domain View Transitions_

The advent of [View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) has brought native cross-document transitions to the browser, which is great.

However, view transitions are [strictly cross-origin](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#:~:text=currently%20mpa-,view,documents).

Enter: 𓂩 Handoff 𓂩

This is **an extremely hacky demo** of what "cross-domain view transitions" might look like.

## Try it

Open **Uniform** from the Sites navigation, then click **Victor**. Watch the logo slide into place, the site name change from Uniform to Victor, and one set of menu labels fade into the next. Try **Whiskey** for a third layout. Click **𓂩HANDOFF𓂩** to return to the project home.

> [!NOTE]
> Yes, there's still a bit of jitter, I know.

## How Does it Work?

To be honest: it's [one enormous pile of URL fragment.](https://tenor.com/view/shit-pile-of-shit-jurassic-park-jeff-goldblum-dung-gif-5688290)

1. **Measure the old page.** When you click a Handoff link, the outgoing page records where each participating element sits in the viewport and how big it is. Elements can "send" any CSS property they want.

The two sites use matching IDs, such as `header-logo`, so the destination knows which measurements belong to which element.

Elements that don't match ("exiting" or "entering") are faded out or faded in, similar to the View Transition browser defaults.

2. **Send those measurements in the link.** The outgoing page appends them to the destination URL after `#:!!!:𓂩` — this acts as a unique marker for Handoff data, similar to [the `:~:` Text Fragment directive used for arbitrary text highlighting](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment/Text_fragments#:~:text=otherwise%20known,directive) recently added to modern browsers.

The destination reads and removes the fragment as it loads. Everything it needs travels with the link, so this can work on your first visit without shared storage or a separate server request for the measurements.

3. **Recreate the starting frame and animate.** The destination uses the measurements to make each matching element briefly look like it did on the old page. It then switches the element to its own layout. Both snapshots happen on the destination page, and each element animates as soon as it’s ready. [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)

If your browser doesn’t support element-scoped view transitions, the links still take you to the next site.

## Under the hood

The Sites bar sends its bounds so it can resize between layouts. The site name and navigation labels also send text and typography so the starting frame can use the old page’s words and type. The default duration is 800 ms. Incoming menu labels wait 500 ms before fading in.

Is this extremely hacky? Yes.

Does it work well? Kind of.

# 𓂩 Handoff 𓂩

© Paul Murray 2026
