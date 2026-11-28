# Cross-origin view transitions

A local demo of a shared hexagon logo moving between two desktop headers. It recreates the full-width header on Vercel’s Workflows page and the centered, 1448 px header on the Workflow SDK’s AI guide. At a viewport width of 1920 CSS pixels, the logo moves 236 pixels to the right. [Vercel Workflows](https://vercel.com/docs/workflows) · [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai)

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

Open [Uniform](https://uniform.localhost/) in a browser viewport wider than 1448 CSS pixels and try the three comparison links in the same tab. The first two open [Victor’s guide](https://victor.localhost/guide). The third opens [Uniform’s guide](https://uniform.localhost/guide) on the source origin. Use **Return to the source** between comparisons. The original standalone demo is archived in `.archive/demo.mjs`.

## Compare the three links

1. **Cross-origin navigation with the hexagon animation** opens the guide on `victor.localhost`. The guide animates its own hexagon from the previous header’s position to its new position over 320 ms.
2. **Cross-origin navigation with only the native CSS opt-in** opens the same guide on `victor.localhost`. The hexagon appears directly in its final position. Native cross-document View Transitions require the two pages to share an origin. [CSS View Transitions Level 2](https://drafts.csswg.org/css-view-transitions-2/#navigation-can-trigger-a-cross-document-view-transition)
3. **Same-origin navigation with the native CSS opt-in** opens the guide on `uniform.localhost`. In supporting browsers, the browser animates the two SVGs that share the name `vercel-triangle`.

The guide reports whether the browser supplied a native transition through the `pagereveal` event. With motion enabled in a supporting browser, the three results are **No**, **No**, and **Yes**. At 1448 CSS pixels or narrower, the logos line up. The demo also respects the system’s reduced-motion preference.

## How the cross-origin animation works

On a regular same-tab activation of the first link, the source adds `#from-workflows` to the destination URL. An inline script in the guide’s head consumes the marker before the header paints and removes it with `history.replaceState()`. Reloading the guide or opening its clean URL shows the header in its final position.

Both headers use a 20 × 20 px hexagon SVG and 24 px of left padding. Centering the guide header adds half the space beyond its 1448 px maximum width to the logo’s horizontal position. The guide translates its SVG left by that amount and animates back to zero. The two pages share only the marker. The animation starts when the guide renders, so a slow navigation can introduce a pause before the logo moves.
