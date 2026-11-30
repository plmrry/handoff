# Cross-origin view transitions

Uniform, Victor, and Whiskey are three independent Next.js sites with different header layouts. Click a site name below the header to navigate. The destination animates the shared hexagon, site name, and switcher labels from their positions on the previous page. Site-specific menu labels fade out and the new menus fade in.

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

Open Uniform and click **Victor** in the site switcher. The two headers use `header-site-name` for their respective names. On arrival, “Victor” starts in the position and typography of “Uniform”, then settles into Victor’s layout. Both snapshots show “Victor”. Uniform’s “Catalogue” has a site-specific ID, so the destination draws a temporary “Catalogue” label with its chevron and fades it out while Victor’s “Sections” menu fades in.

## How the handoff works

1. Each root layout renders `HandoffHead` at the start of its body. It installs two customized built-in elements. `HandoffElement` registers a span under an app-supplied ID. `HandoffLink` renders an anchor with a registered label.
2. On click, the link collects the enabled fields from connected, innermost participants. These can include viewport bounds, nonblank text, selected computed typography, and a menu marker. Each nonempty measurement becomes a URL-encoded ID and JSON value in a fragment beginning with `#__::handoff::`. The payload replaces any original fragment, and `location.assign()` loads the destination page immediately. All handoff animation runs in that new document.
3. At startup, the destination reads the fragment into memory and clears it from the address bar. As matching spans connect, it measures their natural layout, applies the incoming bounds and typography, and calls `Element.startViewTransition()` on each span. The update callback restores the destination styles. Each site supplies its own content, fonts, and logo artwork.
4. Source-only entries with bounds and nonblank text produce temporary labels that fade out. Destination-only menu triggers fade in. The default duration is 800 ms. Reduced motion skips both effects and the matched transitions. When the element-scoped API is unavailable, matching spans keep their normal appearance.

The [package README](./packages/handoff/README.md) documents the transfer props and fragment format. The [planning notes](./.planning/cross-domain-data.md) describe the remaining experiment of showing the actual outgoing text in a matched element’s old snapshot. Contributor guidance lives in [AGENTS.md](./AGENTS.md).

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
