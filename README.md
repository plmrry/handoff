# 𓂩 Handoff 𓂩

*Cross-Domain View Transitions*

**The sites in this demo live on different domains. Handoff makes cross-domain view transitions possible between them.**

Native cross-document view transitions require both pages to share an origin. What if your sites have different domains and you still want the logo to feel like it follows you from one to the next? That’s what Handoff explores. [Chrome’s cross-document view transition guide](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)

## Try it

Pick **Uniform**, **Victor**, or **Whiskey** in the Sites navigation. When you go from Uniform to Victor, watch the shared logo move, the site name change its type and position, and the old menu labels fade out as the new ones fade in. Use **𓂩HANDOFF𓂩** at the top to return to the project home.

## How does it work?

1. **The old page measures the shared elements.** Both sites agree on an ID for each element they share, such as `header-logo`. When you follow a Handoff link, the old page records each participating element’s position and size. It can also record its text and typography.
2. **The link carries those measurements.** They briefly travel in a URL fragment marked `#:!!!:𓂩`. The new page reads and removes that fragment as it starts up. This works on the first visit, without shared storage or a separate server request for the measurements.
3. **The new page runs the animation.** It uses the measurements to recreate the outgoing appearance, then animates to its own layout. The browser takes both snapshots on the new page using element-scoped view transitions. Each matched element can start as soon as it is ready. [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)

If your browser doesn’t support element-scoped view transitions, the links still take you to the next site.

## Under the hood

The Sites bar sends only its position and size. The site name and navigation labels can also send text and typography. By default, each animation runs for 800 ms, and new menu labels wait 500 ms before fading in.

The [Handoff package guide](https://github.com/plmrry/handoff/tree/main/packages/handoff) covers the components and fragment format. The experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
