# 𓂩 Handoff

What if a logo could follow you from one website to another?

Handoff is a little experiment in making that happen. When you click from one demo site to another, watch the logo, the site name, and the navigation. Each site has its own layout and type. The transition gives your eye something familiar to follow as the next page takes over.

## Try it

Pick **Uniform**, **Victor**, or **Whiskey** in the Sites navigation, then jump to another one. Try going from Uniform to Victor and watch the site name change its type, position, and text mid-transition. Click **𓂩HANDOFF𓂩** at the top to return to the project home.

## How does it work?

The browser’s built-in cross-document view transitions work between pages on the same origin. The sites in this demo live on different domains, so Handoff gives the next page a little help on the very first click. [Cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)

1. **The old page measures what you can see.** The sites agree on which elements correspond, using IDs such as `header-logo`. When you click a Handoff link, the page records the position and size of each participating element, plus its text and typography where requested.
2. **The link carries those measurements.** Look for the wonderfully odd `#:!!!:𓂩` in the address bar. It marks a URL fragment carrying the outgoing layout. The next site can read it on your first visit without shared storage or a server request for those measurements.
3. **The new page runs the animation.** It uses the measurements to recreate the starting appearance for each shared element, then animates to its own layout using the browser’s element-scoped view transitions. Both snapshots happen on the new page, and each element can start as soon as it is ready. [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)

Watch the menus, too. The old labels fade out in place, and the new ones fade in. If your browser lacks element-scoped view transitions, the links still take you to the next site.

## Under the hood

The Sites bar sends just its bounds. The site name and navigation labels can also send text and typography. The default animation runs for 800 ms, and new menu labels wait 500 ms before fading in. Reloading or sharing a URL with the handoff fragment can replay measurements from a different screen.

The [Handoff package guide](https://github.com/plmrry/cross-origin-view-transitions/tree/main/packages/handoff) covers the components and fragment format. The experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
