# Handoff

Handoff asks whether two independently hosted websites can make a shared header feel continuous when a visitor follows a link between them for the first time. The visitor leaves one site and loads a whole new document. The logo should appear to travel to its new position, the site switcher should resize, and controls specific to either site should fade in or out. Both sites cooperate by installing a small runtime and agreeing on IDs for the elements they share. Each keeps its own URL, markup, typography, and layout.

The experiment grew out of the different headers on Vercel’s Workflows documentation and the Workflow SDK AI guide. The demo uses three small sites so the differences are easy to see and the handoff can be tried in either direction. [Handoff README](../README.md) · [Vercel Workflows](https://vercel.com/docs/workflows) · [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai)

## Try it

The repository is a Node.js 26 and pnpm workspace. From its root, run:

```sh
corepack install
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Turborepo starts three Next.js apps. Portless gives each app a local HTTPS hostname. Open Victor directly, then click **Whiskey** in the Sites bar. Victor’s small uppercase switcher labels sit in a 3 rem bar. Whiskey’s italic serif labels sit in a 6 rem bar. Watch the same three labels as their positions and typography change, then follow a link to Uniform to see a third layout with a 4 rem bar. A direct visit shows the destination’s ordinary header immediately. The local hosts exercise different origins; the project’s deployment goal is a first trip between unrelated domains, including different top-level domains. [Victor](https://victor.localhost/) · [Whiskey](https://whiskey.localhost/) · [Uniform](https://uniform.localhost/) · [Local setup](../README.md#run-the-demo)

## What the sites share

Each app owns a header and decides where its participants belong. Six IDs recur on every site: the hexagon, the site name, the Sites bar, and one label for each of the three sites. The current site’s label is a non-link with `aria-current="page"`; the other two are links. Giving the label its own ID lets it move continuously even when it changes from a link on Victor to the current-page label on Whiskey. The bar transfers its bounds separately so its height can change independently of the labels inside it. [Victor header](../apps/victor/src/app/header.tsx) · [Whiskey header](../apps/whiskey/src/app/header.tsx) · [Site names and URLs](../packages/sites/index.ts)

Each site also has three menu triggers with site-specific IDs. Victor’s “Sections” has no counterpart on Whiskey. Its outgoing label and chevron fade out at their Victor position while Whiskey’s “Tuner” trigger fades in at its own position. Base UI owns the actual buttons, popups, and menu items. The temporary outgoing label is purely visual. [Shared menu component](../packages/header/menu.tsx) · [Menu styles](../packages/header/menu.css)

## What happens on one click

1. **Install before the header is parsed.** Each root layout renders `HandoffHead`. Next.js inserts one native inline script into the initial document, so the browser can register participants before React hydrates the header. The script comes from stringifying a self-contained initializer. An optional speculation rule lets the browser prerender the supplied destination URLs. [HandoffHead](../packages/handoff/src/handoff-head.tsx) · [Bootstrap](../packages/handoff/src/handoff-bootstrap.tsx)
2. **Measure the departing page.** `HandoffElement` renders a customized span. In the default runtime, spans register in memory as they connect and unregister as they disconnect. `HandoffLink` renders a customized anchor whose click handler collects the measurements. The bar requests only its viewport rectangle. Labels configured with `transferAll` also send their text and computed typography, including font family, size, weight, and letter spacing. These values come from the layout the visitor was actually looking at. [HandoffElement](../packages/handoff/src/handoff-element.tsx) · [HandoffLink](../packages/handoff/src/handoff-link.tsx)
3. **Carry the measurements in the URL hash.** The sender encodes each ID and JSON measurement into a fragment beginning with `#__::handoff::`. It clears an earlier handoff hash from the departing history entry and navigates to the destination with the new hash. Whiskey’s server receives an ordinary page request. The fragment stays in the browser, where Whiskey’s initializer reads it. It remains visible in the address bar until the next handoff. [Wire format](../packages/handoff/README.md#fragment-format-and-navigation) · [URL fragments](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment)
4. **Build the starting frame on the destination.** Whiskey pairs incoming IDs with its own elements. It temporarily applies Victor’s bounds and transferred typography, then calls `Element.startViewTransition()` on each local scope. The header and Sites bar are separate scopes. The bar and its three labels share a capture because resizing the bar changes the labels’ positions. In the update callback the runtime restores Whiskey’s styles, and the browser animates between the two snapshots. The stylesheet sets the default duration to 800 ms. [Simple runtime](../packages/handoff/src/initialize-handoff.simple.ts) · [Transition styles](../packages/handoff/src/view-transitions.css)

**Both snapshots are taken on Whiskey.** The receiving site supplies the hexagon artwork and the live children of matched elements. The matched site name therefore reads “Whiskey” even in the snapshot styled and positioned like Victor. Only a source-only preview draws the outgoing text itself. This explains why passing rectangles alone lost visual continuity: Whiskey’s large italic labels appeared immediately inside boxes measured for Victor’s small uppercase type.

## Why there are two runtimes

- **The simple runtime is the default.** Its two custom elements own registration, navigation, and arrival. As spans connect, the runtime schedules their scope for an animation frame. If the parser is still inside that scope, it waits another frame so a partially parsed logo or label does not determine the starting geometry. It handles matched movement, typography, and one-sided fades. [Simple initializer](../packages/handoff/src/initialize-handoff.simple.ts)
- **The full runtime is selected with `<HandoffHead urls={urls} simple={false} />`.** It hides pending participants while preserving their layout boxes. A hidden readiness marker after each scope starts its transition as soon as that scope’s markup is complete. It also handles fragmented inline labels and uses a transparent sizing snapshot to keep the content below the Sites bar aligned with its moving bottom border. Both runtimes consume the demo’s handoff markup. [Full initializer](../packages/handoff/src/initialize-handoff.ts) · [Package guide](../packages/handoff/README.md)

## Why the workaround exists, and what could replace it

This is an **extremely hacky use of a URL hash**. Native cross-document view transitions require eligible same-origin navigation and opt-in from both pages. A native element-scoped transition animates content within one document. Neither gives Whiskey a snapshot of the Victor document it just replaced. The hash makes a first-click handoff possible without shared storage, a persistent iframe, or an extra request to look up the source layout. The price is a visible payload and an approximation of the outgoing page. Reloading or sharing that URL can replay measurements captured at a different viewport size. [Native cross-document transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) · [Element-scoped transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using_element-scoped)

**If the sites can share an origin**, host them at paths such as `/victor` and `/whiskey`. Put the following CSS on both pages and give the corresponding logo the same unique transition name. An ordinary eligible link navigation then lets the browser capture the actual outgoing and incoming documents. That removes the need for the measurement registry, URL payload, and reconstructed starting frame. [Cross-document opt-in and shared elements](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)

```css
@view-transition {
  navigation: auto;
}

.header-logo {
  view-transition-name: header-logo;
}
```

**If independent domains are essential**, a same-tab form POST could carry the measurements in its request body. The receiving server could embed them in the initial HTML and keep the address bar clean. This changes the transport and reload behavior; the destination would still need to reconstruct the outgoing appearance. The project’s open experiments include drawing the old text for a matched label and checking the first visible frame on genuinely unrelated production domains. [Cross-domain data plan](./cross-domain-data.md) · [First-frame and transport analysis](./astra-advice.md)
