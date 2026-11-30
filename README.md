# 🤝 Handoff: Cross-Domain View Transitions

## What

[View Transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) are great, but they are [strictly same-origin](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#basic_mpa_view_transition:~:text=Currently%20MPA%20view%20transitions,same%2Dorigin%20documents).

As `mozilla.org` reads:

> [!NOTE]
> Note: Currently MPA view transitions can only be created between same-origin documents, but this restriction may be relaxed in future implementations.

Handoff lets two sites on different domains make a shared element appear to travel between them. Both sites give the element the same ID, such as `header-logo`. Each site chooses where to place it and how to style it.

When you follow a link, the departing page measures its shared elements and writes their bounds, text, and requested typography into the destination **URL hash**. Each matching span on the receiving page calls its own `startViewTransition()` as soon as its content is measurable. Both snapshots are taken on the receiving page. [Element-scoped view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)

## Why

Two related sites can share a logo and navigation while living on entirely different domains. A visitor recognizes the logo on both pages, but an ordinary navigation cuts straight from one layout to the other. Native cross-document view transitions can animate that change when both documents share an origin and opt in. Handoff explores what two independently hosted sites can do on a visitor’s **first click** between them. [Native cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)

The URL hash is an **extremely hacky workaround** for that first visit. The link itself carries the outgoing layout, so the sites can cooperate without shared storage, a persistent iframe, or a server request to retrieve the measurements. The cost is visible in the address bar: copying the URL or refreshing the page can replay coordinates captured for a different viewport. The demo exercises this idea on three local HTTPS origins.

## How Handoff works

**An insane URL fragment.** When you click a link, the departing page (Old) packs the shared elements’ IDs, bounds, text, and typography into one huge URL fragment and appends it to the receiving page’s URL.

That’s how Old sends its layout to New. New reads the fragment in the browser and uses it to reconstruct the starting frame.

1. **Send measurements on click.** A `HandoffLink` measures the registered elements on the departing page. The logo sends its rectangle, the site name and labels send their bounds, text, and typography, and the Sites bar sends just its bounds. The link writes the encoded entries into the destination fragment after `#__::handoff::`, clears any handoff fragment from the departing history entry, and calls `location.assign()`.
2. **Match each arriving span.** The span looks up its own ID in the fragment. Both pages declare the same axis for a shared element. Use `axis="inline"` for a label or `axis="block"` for a bar. Unmatched non-menu spans and spans with an axis mismatch show their destination content immediately.
3. **Animate each match independently.** A matched span uses its incoming bounds, text, and typography for the old snapshot. Its own transition update callback restores the destination appearance. On a trip from Uniform to Victor, the site name moves from “Uniform” in its outgoing font and position to “Victor” in its new font and position. The logo, Sites bar, and individual navigation labels can each start as soon as they are ready.

The default duration is 800 ms. On a handoff, each destination-only header menu trigger starts its own transition as it connects. It stays invisible for 500 ms, then fades in linearly over the shared duration. Direct visits show the menus immediately. Once the destination markup is parsed, outgoing menu labels and their chevrons fade out in place over the shared duration. Browsers without element-scoped transitions show the ordinary destination page.

The package guide includes component examples and the fragment format. The planning notes cover the fields a site can transfer and how to measure the first visible frame. [Handoff package README](./packages/handoff/README.md) · [Cross-domain data plan](./.planning/cross-domain-data.md) · [First-frame timing notes](./.planning/astra-advice.md) · [Contributor guidance](./AGENTS.md)

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
