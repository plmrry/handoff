# Handoff

Handoff demonstrates shared-element transitions across three independent Next.js sites, Uniform, Victor, and Whiskey, with different header layouts. Click a site name below the header to navigate. Each site registers six shared elements and three site-specific menu triggers. The shared hexagon and site name move between headers, and the Sites navigation bar resizes while its three labels move inside it.

The goal is a first visit between unrelated domains such as `https://uniform.site` and `https://victor.cafe`. Each site renders its own page and installs the Handoff runtime. The local demo uses three HTTPS hostnames under `.localhost`. Testing between unrelated production domains is a separate step in the [cross-domain data plan](./.planning/cross-domain-data.md).

## Run the demo

The workspace uses Node.js 26 and pins pnpm 12.23.0 through Corepack. Portless routes each local hostname to its own Next.js server.

- [Uniform](https://uniform.localhost/) uses backend port 4321.
- [Victor](https://victor.localhost/) uses backend port 4322.
- [Whiskey](https://whiskey.localhost/) uses backend port 4323.

From the repository root, install the pinned pnpm version and start all three apps with Turborepo.

```sh
corepack install
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Portless listens on HTTPS port 443. On the first run, macOS may ask you to approve its local certificate authority. If the proxy is already running and the browser shows a certificate warning, run `corepack pnpm exec portless trust` from the repository root to open the trust prompt.

To start Victor on its own at the same Portless hostname, run `corepack pnpm --dir apps/victor dev` from the repository root. Substitute `apps/uniform` or `apps/whiskey` for the other apps. To run the production builds, use `corepack pnpm build` followed by `corepack pnpm start`. Stop the development servers first so their ports are available.

## What to look for

Open Uniform and click **Victor** in the site switcher. In a browser with customized built-in elements and element-scoped view transitions, look for three changes.

- **Site name and hexagon.** “Victor” starts at the position of “Uniform”, using Uniform’s typography, then settles beside the hexagon in Victor’s header. Both snapshots read “Victor”.
- **Sites bar.** The bar shrinks from 4 rem to 3 rem. Its three labels move independently, and the page content follows its bottom border. Continue to Whiskey to see the bar expand to 6 rem and the labels change to italic serif.
- **Menus.** Uniform’s “Catalogue”, “Resources”, and “Community” labels and chevrons fade out at their old positions. Victor’s “Sections”, “Editions”, and “Studio” triggers fade in where they belong. Open Victor directly to see its menus immediately.

## How Handoff works

1. **Send measurements on click.** A `HandoffLink` measures the registered elements on the departing page. The logo sends its rectangle, the site name and labels send their bounds, text, and typography, and the Sites bar sends just its bounds. The link writes the encoded entries into the destination fragment after `#__::handoff::`, clears any handoff fragment from the departing history entry, and calls `location.assign()`.
2. **Prepare each scope as its HTML arrives.** The destination’s `HandoffHead` emits a native inline script that reads the fragment and leaves it in the URL. Participating spans register as the parser reaches them. A hidden `handoff-ready` span immediately after the header and another after the Sites navigation tell the runtime when it can measure each complete scope. Until then, pending spans stay hidden but occupy their layout boxes.
3. **Animate the destination document.** Each scope calls `Element.startViewTransition()` once. For the old snapshot, matched elements use the incoming geometry and typography. The callback restores their destination styles and includes the arriving menu triggers in the new snapshot. The Sites bar and its three labels each get a snapshot group. A transparent `::before` on the navigation scope supplies an animated height in normal flow.
4. **Fade the departed labels.** At the end of parsing, the runtime starts any remaining scopes and creates temporary previews for incoming IDs with bounds, nonblank text, and no destination element. Each preview fades out in its own transition. The demo’s menu stylesheet draws the chevrons. The default animation duration is 800 ms. Browsers without element-scoped transitions show the ordinary destination page.

For component examples and the fragment format, see the [handoff package README](./packages/handoff/README.md). The next rendering experiment is to show the outgoing text in a matched element’s old snapshot. The planning notes cover that experiment and how to measure the first visible frame. [Cross-domain data plan](./.planning/cross-domain-data.md) · [First-frame timing notes](./.planning/astra-advice.md) · [Contributor guidance](./AGENTS.md)

The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).
