# Cross-origin view transitions

Three local sites share one 20 × 20 px hexagon logo. Uniform places it at the left of a Swiss-style signal catalogue, Victor centers it in an editorial masthead, and Whiskey insets it from the left beside the radio station name. The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).

## Run the demo

The pnpm workspace contains three independent Next.js apps. Portless serves each app on its own local HTTPS hostname and forwards requests to the corresponding Next.js server.

- [Uniform](https://uniform.localhost/) uses backend port 4321 and serves the source header and the same-origin guide.
- [Victor](https://victor.localhost/) uses backend port 4322 and serves the cross-origin destination and its guide.
- [Whiskey](https://whiskey.localhost/) uses backend port 4323 and links to Uniform and Victor.

From the repository root, install the pinned pnpm version and start all three apps with Turborepo.

```sh
corepack install
corepack pnpm install
corepack pnpm dev
```

Portless listens on HTTPS port 443. On the first run, macOS may ask you to approve its local certificate authority. If the proxy is already running and the browser shows a certificate warning, run `corepack pnpm exec portless trust` from the repository root to open the trust prompt.

To start Victor on its own at the same Portless hostname, run `corepack pnpm --dir apps/victor dev` from the repository root. Substitute `apps/uniform` or `apps/whiskey` for the other apps. To run the production builds, use `corepack pnpm build` followed by `corepack pnpm start`. Stop the development servers first so their ports are available.

## Try the transitions

- **Cross-origin.** In a viewport wider than 1448 CSS pixels, open [Uniform](https://uniform.localhost/) and select Victor in the signal index. On a regular same-tab navigation, Uniform appends a short arrival marker. Victor consumes the marker before paint and moves its own logo from Uniform’s left margin to the middle of its masthead over 320 ms. At 1920 px wide, the logo’s left edge moves from 24 px to 950 px. Opening Victor directly shows the logo in its final position.
- **Same-origin.** Follow **Transition guide** in Uniform’s header or Catalogue menu. On wide screens the guide centers its header inside a 1448 px container. Supporting browsers animate the shared logo during navigation and the guide reports whether the browser supplied a native view transition. [CSS View Transitions Level 2](https://drafts.csswg.org/css-view-transitions-2/#navigation-can-trigger-a-cross-document-view-transition)

Both animations respect the system’s reduced-motion preference. The original standalone demo is archived in `.archive/demo.mjs`.
