$$
\Huge\text{🤝}
$$

# Handoff

## Cross-domain View Transitions

## What

[View Transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) are great, but they are [strictly same-origin](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using#basic_mpa_view_transition:~:text=Currently%20MPA%20view%20transitions,same%2Dorigin%20documents).

As `mozilla.org` reads:

> [!NOTE]
> Note: Currently MPA view transitions can only be created between same-origin documents, but this restriction may be relaxed in future implementations.

Handoff lets two sites on different domains make a shared element appear to travel between them. Both sites give the element the same ID, such as `header-logo`. Each site chooses where to place it and how to style it.

When you follow a link, the departing page measures its shared elements and writes their bounds, text, and requested typography into the destination **URL hash**. The receiving page reads the hash and places its own elements at the outgoing positions. It then calls `Element.startViewTransition()` to animate them into its layout. Both snapshots are taken on the receiving page. [Project walkthrough](./.planning/explanation.md)

## Why

Two related sites can share a logo and navigation while living on entirely different domains. A visitor recognizes the logo on both pages, but an ordinary navigation cuts straight from one layout to the other. Native cross-document view transitions can animate that change when both documents share an origin and opt in. Handoff explores what two independently hosted sites can do on a visitor’s **first click** between them. [Native cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)

The URL hash is an **extremely hacky workaround** for that first visit. The link itself carries the outgoing layout, so the sites can cooperate without shared storage, a persistent iframe, or a server request to retrieve the measurements. The cost is visible in the address bar: copying the URL or refreshing the page can replay coordinates captured for a different viewport. The demo exercises this idea on three local HTTPS origins. A first trip between unrelated production domains remains a separate verification step. [Cross-domain data plan](./.planning/cross-domain-data.md)
at their old positions. Victor’s “Sections”, “Editions”, and “Studio” triggers fade in where they belong. Open Victor directly to see its menus immediately.

## How Handoff works

**An insane URL fragment.** When you click a link, the departing page (Old) packs the shared elements’ IDs, bounds, text, and typography into one huge URL fragment and appends it to the receiving page’s URL. That’s how Old sends its layout to New. New reads the fragment in the browser and uses it to reconstruct the starting frame.

1. **Send measurements on click.** A `HandoffLink` measures the registered elements on the departing page. The logo sends its rectangle, the site name and labels send their bounds, text, and typography, and the Sites bar sends just its bounds. The link writes the encoded entries into the destination fragment after `#__::handoff::`, clears any handoff fragment from the departing history entry, and calls `location.assign()`.
2. **Prepare each scope as its HTML arrives.** The destination’s `HandoffHead` emits a native inline script that reads the fragment and leaves it in the URL. Participating spans register as the parser reaches them. A hidden `handoff-ready` span immediately after the header and another after the Sites navigation tell the runtime when it can measure each complete scope. Until then, pending spans stay hidden but occupy their layout boxes.
3. **Animate the destination document.** Each scope calls `Element.startViewTransition()` once. For the old snapshot, matched elements use the incoming geometry and typography. The callback restores their destination styles and includes the arriving menu triggers in the new snapshot. The Sites bar and its three labels each get a snapshot group. A transparent `::before` on the navigation scope supplies an animated height in normal flow.
4. **Fade the departed labels.** At the end of parsing, the runtime starts any remaining scopes and creates temporary previews for incoming IDs with bounds, nonblank text, and no destination element. Each preview fades out in its own transition. The demo’s menu stylesheet draws the chevrons. The default animation duration is 800 ms. Browsers without element-scoped transitions show the ordinary destination page.

For component examples and the fragment format, see the [handoff package README](./packages/handoff/README.md). The next rendering experiment is to show the outgoing text in a matched element’s old snapshot. The planning notes cover that experiment and how to measure the first visible frame. [Cross-domain data plan](./.planning/cross-domain-data.md) · [First-frame timing notes](./.planning/astra-advice.md) · [Contributor guidance](./AGENTS.md)

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
