# Cross-origin view transitions

This project explores shared-element transitions between cooperating sites on
**unrelated domains**, such as `https://uniform.site` and `https://victor.cafe`.
Each site serves its own document and installs the shared handoff runtime. Matching
element names connect the layouts across navigation; no common origin or parent
domain is required. Those domains illustrate the goal, rather than existing
deployments of this demo.

Three local sites share one 20 × 20 px hexagon logo. Uniform places it at the left of a Swiss-style signal catalogue, Victor centers it in an editorial masthead, and Whiskey insets it from the left beside the radio station name. The original experiment was inspired by the different header layouts on [Vercel Workflows](https://vercel.com/docs/workflows) and the [Workflow SDK AI guide](https://workflow-sdk.dev/docs/ai).

## How the cross-domain handoff works

1. Each app renders `HandoffHead` in its document head to install the runtime.
   `HandoffElement` registers content under a required `viewTransitionName`.
   Matching names identify corresponding elements on the two sites.
2. A `HandoffLink` with `handoff={true}` measures registered elements and encodes
   their viewport rectangles in the destination URL fragment, beginning with
   `#__::handoff::&`. Its label is also a registered element. When measurements
   exist, the payload replaces any original destination fragment.
3. `HandoffExit` optionally fades its direct child elements and their descendants
   over 240 ms before the link loads the destination with `location.assign()`.
4. The destination reads the fragment and waits until it can reveal registered
   elements. It temporarily translates and scales matching elements to the source
   rectangles, then uses `document.startViewTransition()` within its own document
   to animate them into their normal positions over 320 ms.
5. The runtime removes the handoff fragment and temporary styles. Reloads and
   history navigations do not replay the custom arrival animation.

The fragment carries **geometry, not a rendered snapshot**. Both arrival snapshots
show the destination's content, so a changed label or image does not crossfade from
the source's actual appearance. Departure and arrival are separate animations with
a document load between them. The implementation does not use shared cookies,
storage, or workers, and does not require the domains to be related.

See the [handoff package README](./packages/handoff/README.md) for component props
and the detailed lifecycle, and [AGENTS.md](./AGENTS.md) for project guidance.

## Planned source-content handoff

The [cross-domain data plan](./.planning/cross-domain-data.md) explores how to
carry the source appearance into the destination transition. Its first proposed
experiment adds the actual source label to each named rectangle in the URL
fragment. The destination would render a temporary copy using that text and the
shared logo, then transition to its own label and layout. For example, the old
snapshot could show “Uniform & Co. ✦” and the new snapshot “Victor”.

This is planned work. The current runtime sends rectangles only. The experiment
should preserve compatibility with rectangle-only senders, distinguish missing
text from an empty label, and clean up temporary content on completion, errors,
and history restoration. Artwork IDs and bitmap payloads are later options when
shared assets and text cannot reproduce the source appearance.

Validation should begin with one same-tab click on a fresh destination visit and
then repeat between actual unrelated HTTPS domains, including different viewport
sizes and reduced motion. An iframe preview can display data while both documents
are alive, but the subsequent top-level destination still needs its own payload.
A persistent iframe shell retains the shell's origin in the address bar.

## Run the demo

The pnpm workspace contains three independent Next.js apps and uses Node.js 26
with pnpm 12.23.0 pinned through Corepack. Portless serves each app on its own local
HTTPS hostname and forwards requests to the corresponding Next.js server. These
`.localhost` hostnames are development stand-ins for independent domains; the
handoff mechanism does not depend on their shared suffix.

- [Uniform](https://uniform.localhost/) uses backend port 4321 and serves the signal catalogue.
- [Victor](https://victor.localhost/) uses backend port 4322 and serves the editorial destination.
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

- **Cross-domain handoff.** Use the site switcher to navigate between any pair of Uniform, Victor, and Whiskey. The shared logo and switcher labels participate through matching `viewTransitionName` values. Whiskey's radio menu uses `HandoffExit`. The custom runtime calls the browser APIs directly, without compatibility detection.

The original standalone demo is archived in [`.archive/demo.mjs`](./.archive/demo.mjs).
