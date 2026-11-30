# Cross-origin view transitions

Uniform, Victor, and Whiskey are three independent Next.js sites with different header layouts. Click a site name below the header to navigate. Each handoff has six participants. The shared hexagon and site name move between headers, and the Sites navigation bar resizes while its three labels move inside it.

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

Open Uniform and click **Victor** in the site switcher. The two headers use `header-site-name` for their respective names. On arrival, “Victor” starts in the position and typography of “Uniform”, then settles into Victor’s layout. Both snapshots show “Victor”. The switcher shrinks from Uniform’s 4 rem height to Victor’s 3 rem height, moving its bottom border and the content below. The three labels move inside the resizing bar. Victor’s “Sections” menu opens its own popup. Each site renders those controls as part of its normal header.

## How the handoff works

1. Each root layout renders `HandoffHead` at the start of its body. `HandoffElement` registers a native HTML element under an app-supplied ID. It defaults to a span. The switcher uses `as="nav"` and `aria-label="Sites"`. `HandoffLink` renders an anchor with a registered label.
2. On click, the link collects viewport bounds, nonblank text, and computed typography according to each participant’s transfer options. It measures connected innermost participants and includes their container when it explicitly transfers only bounds. The bar sends its `sites-nav` rectangle and each label sends its own entry. Each nonempty measurement becomes a URL-encoded ID and JSON value in a fragment beginning with `#__::handoff::`. The payload replaces any original fragment, and `location.assign()` loads the destination page immediately. All handoff animation runs in that new document.
3. The destination reads the fragment and clears it from the address bar. It measures the final layout, then sets the bar to its incoming bounds. Each label starts at its own incoming position and captures its destination content with the transferred typography. As the live bar resizes and moves, each label animates the remaining distance within it. Each site supplies its own content, fonts, and logo artwork.
4. Source-only entries with bounds and nonblank text produce temporary labels that fade out. The default duration is 800 ms. When the element-scoped API is unavailable, matching elements keep their normal appearance.

The [package README](./packages/handoff/README.md) documents the transfer props and fragment format. The [planning notes](./.planning/cross-domain-data.md) describe the remaining experiment of showing the actual outgoing text in a matched element’s old snapshot. Contributor guidance lives in [AGENTS.md](./AGENTS.md).

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
