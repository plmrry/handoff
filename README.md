# Cross-origin view transitions

Uniform, Victor, and Whiskey are three independent Next.js sites with different header layouts. Click a site name below the header to navigate. Each site registers six shared elements and three site-specific menu triggers. The shared hexagon and site name move between headers, and the Sites navigation bar resizes while its three labels move inside it.

The goal is a first visit between unrelated domains such as `https://uniform.site` and `https://victor.cafe`. Each site renders its own page and installs the handoff runtime. The local demo uses three HTTPS hostnames under `.localhost`. Testing between unrelated production domains is a separate step in the [cross-domain data plan](./.planning/cross-domain-data.md).

## Run the demo

The workspace uses Node.js 26 and pins pnpm 12.23.0 through Corepack. Portless routes each local hostname to its own Next.js server.

- [Uniform](https://uniform.localhost/) uses backend port 4321.
- [Victor](https://victor.localhost/) uses backend port 4322.
- [Whiskey](https://whiskey.localhost/) uses backend port 4323.

From the repository root, install the pinned pnpm version and start all three apps with Turborepo.

```sh
corepack install
corepack pnpm install
corepack pnpm dev
```

Portless listens on HTTPS port 443. On the first run, macOS may ask you to approve its local certificate authority. If the proxy is already running and the browser shows a certificate warning, run `corepack pnpm exec portless trust` from the repository root to open the trust prompt.

To start Victor on its own at the same Portless hostname, run `corepack pnpm --dir apps/victor dev` from the repository root. Substitute `apps/uniform` or `apps/whiskey` for the other apps. To run the production builds, use `corepack pnpm build` followed by `corepack pnpm start`. Stop the development servers first so their ports are available.

## What to look for

Open Uniform and click **Victor** in the site switcher. The two headers use `header-site-name` for their respective names. On arrival, “Victor” starts in the position and typography of “Uniform”, then settles into Victor’s layout. Both snapshots show “Victor”. The switcher shrinks from Uniform’s 4 rem height to Victor’s 3 rem height, moving its bottom border and the content below. The three labels move inside the resizing bar. Uniform’s “Catalogue”, “Resources”, and “Community” labels and chevrons fade out where they appeared on Uniform. Victor’s “Sections”, “Editions”, and “Studio” triggers fade in at their final positions. Open Victor directly and the triggers appear immediately.

## How the handoff works

1. Each root layout renders `HandoffHead` at the start of its body. `HandoffElement` registers a span under an app-supplied ID. The Sites navigation landmark acts as the transition scope for the resizing bar and its labels. `HandoffLink` renders an anchor with a registered label.
2. On click, the link collects viewport bounds, nonblank text, and computed typography according to each participant’s transfer options. It measures connected innermost participants and includes their container when it explicitly transfers only bounds. The bar sends its `sites-nav` rectangle and each label sends its own entry. Each nonempty measurement becomes a URL-encoded ID and JSON value in a fragment beginning with `#__::handoff::`. The payload replaces the destination fragment. The link clears the departing page’s handoff fragment from its current history entry, then calls `location.assign()`. All handoff animation runs in that new document.
3. The destination reads the fragment and leaves it in the URL, measures its final layout, and stages the matched elements at their incoming positions. The shared header and the Sites navigation landmark each call `Element.startViewTransition()`. Inside each scope, `view-transition-name: match-element` gives every participant its own snapshot group. The update callback restores the destination styles, and the browser animates the groups between the two layouts.
4. The Sites navigation takes its final height in the callback. The browser animates the bar and its three labels independently. The wrapper’s transparent `::before` provides a sizing group that changes height in normal flow so the page content follows the bar’s visible bottom border.
5. An incoming ID with bounds and nonblank text but no destination match gets a temporary label that fades out in its own element-scoped transition. For a menu trigger, the preview includes the chevron. The arriving site’s triggers fade in place through an element-scoped transition. Base UI handles their popups and menu items. The default duration is 800 ms. Browsers without element-scoped transitions show the ordinary destination page.

The [package README](./packages/handoff/README.md) documents the transfer props and fragment format. The [planning notes](./.planning/cross-domain-data.md) describe the remaining experiment of showing the actual outgoing text in a matched element’s old snapshot. Contributor guidance lives in [AGENTS.md](./AGENTS.md).

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
