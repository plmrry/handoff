# Whiskey · Handoff demo

- Portless serves [Whiskey](https://whiskey.localhost/) from app port `4323`. The [root README](../../README.md) covers starting all three sites.
- The [root layout](./src/app/layout.tsx) renders `HandoffHead` first in the body and passes every URL from the [shared site list](../../packages/sites/index.ts). The [home page](./src/app/page.tsx) renders the header before the signal-flag content.
- The [app header](./src/app/header.tsx) owns the layout and menu labels. The sticky header centers the logo, site name, and Radio menu and allows them to wrap. Keep the Tuner, Stations, and Broadcasts trigger IDs under `header-menu-whiskey-*`. The 6rem Sites row uses italic Geist Serif labels.
- Keep a hidden `handoff-ready` span immediately after the shared header and another immediately after the Sites landmark. Each marker starts its preceding scope when the parser reaches it. The Sites landmark has one direct child, the bounds-only `sites-nav` span. Its Whiskey item carries `aria-current="page"` and the other two items use `HandoffLink`. See the [repository guidance](../../AGENTS.md) for the shared IDs and transfer fields.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
