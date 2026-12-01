import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import {
  DemoHeaderMenu,
  HeaderMenu,
  HeaderMenuItem,
} from "@packages/header/menu";
import Logo from "@packages/logo";
import sites from "@packages/sites";

const menuClassName = "z-50 font-(family-name:--font-geist-pixel-grid)";

export default function Header(props: { guide?: boolean }) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-20 z-20 border-be border-white/25 bg-black">
        <div
          className="mx-auto flex min-h-20 flex-wrap items-center gap-4 px-6 font-(family-name:--font-geist-pixel-grid) text-xl font-medium tracking-[-0.055em] data-guide:max-w-362"
          data-guide={props.guide || undefined}
        >
          <span className="flex items-center gap-3">
            <HandoffElement axis="inline" data-handoff-id="header-logo">
              <Logo />
            </HandoffElement>
            <HandoffElement
              axis="inline"
              data-handoff-id="header-site-name"
              transferAll
            >
              Uniform
            </HandoffElement>
          </span>
          <nav
            aria-label="Uniform navigation"
            className="flex flex-wrap items-center gap-x-7"
          >
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-uniform-catalogue"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Catalogue">
                <HeaderMenuItem>Signal archive</HeaderMenuItem>
                <HeaderMenuItem>Field notes</HeaderMenuItem>
                <HeaderMenuItem>Dispatches</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-uniform-resources"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Resources">
                <HeaderMenuItem>Reference library</HeaderMenuItem>
                <HeaderMenuItem>Getting started</HeaderMenuItem>
                <HeaderMenuItem>Examples</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-uniform-community"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Community">
                <HeaderMenuItem>Meetups</HeaderMenuItem>
                <HeaderMenuItem>Contributors</HeaderMenuItem>
                <HeaderMenuItem>Newsletter</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-uniform-demo"
              transferAll
            >
              <DemoHeaderMenu className={menuClassName} />
            </HandoffElement>
          </nav>
        </div>
      </SharedHeader>
      <nav aria-label="Sites">
        <HandoffElement
          axis="block"
          className="flex h-16 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-pixel) text-lg tracking-widest uppercase *:flex *:items-center sm:gap-4 sm:text-xl"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Uniform" ? (
              <span aria-current="page" className="px-3 py-2" key={site.name}>
                <HandoffElement
                  axis="inline"
                  className="items-[inherit] inline-flex gap-[inherit] underline decoration-wavy"
                  data-handoff-id={`site-nav-link-${site.name.toLowerCase()}`}
                  transferAll
                >
                  {site.name}
                </HandoffElement>
              </span>
            ) : (
              <HandoffLink
                className="px-3 py-2 hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2"
                data-handoff-id={`site-nav-link-${site.name.toLowerCase()}`}
                href={site.href}
                key={site.name}
                transferAll
              >
                {site.name}
              </HandoffLink>
            ),
          )}
        </HandoffElement>
      </nav>
    </>
  );
}
export type Header = typeof Header;
