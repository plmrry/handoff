import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import HandoffMark from "@packages/header/logo";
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
      <SharedHeader className="sticky inset-bs-14 z-20 border-be border-white/25 bg-black lg:inset-bs-20">
        <div
          className="mx-auto flex min-h-14 items-center gap-3 px-4 font-(family-name:--font-geist-pixel-grid) text-xl font-medium tracking-[-0.055em] data-guide:max-w-362 max-lg:justify-between lg:min-h-20 lg:flex-wrap lg:gap-4 lg:px-6"
          data-guide={props.guide || undefined}
        >
          <span className="flex items-center gap-2 max-lg:min-w-30 max-lg:flex-none max-lg:[font-size:var(--text-lg)] lg:gap-3">
            <HandoffElement
              artwork={{
                current: "hexagon",
                variants: { handoff: <HandoffMark />, hexagon: <Logo /> },
              }}
              axis="inline"
              className="inline-flex shrink-0 items-center"
              data-handoff-id="header-logo"
              transfer={{ artwork: true, bounds: true }}
            />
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
            className="flex items-center gap-x-4 max-lg:-me-4 max-lg:min-w-0 max-lg:grow max-lg:basis-0 max-lg:justify-start max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:border-s max-lg:border-white/20 max-lg:px-4 max-lg:py-1 max-lg:[font-size:var(--text-base)] lg:flex-wrap lg:gap-x-7 max-lg:[&>handoff-element]:flex-none"
            data-handoff-clip-x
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
              <DemoHeaderMenu />
            </HandoffElement>
          </nav>
        </div>
      </SharedHeader>
      <nav aria-label="Sites" className="max-sm:overflow-x-auto">
        <HandoffElement
          axis="block"
          className="relative grid h-16 grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,8rem))_minmax(0,1fr)] border-be border-white/25 font-(family-name:--font-geist-pixel) text-sm tracking-wider uppercase max-sm:h-13 max-sm:min-h-13 max-sm:min-w-min max-sm:grid-cols-[repeat(4,minmax(max-content,1fr))] max-sm:items-center max-sm:gap-0 max-sm:px-1.5 sm:text-xl sm:tracking-widest sm:[&>:nth-child(1)]:col-[2/3] sm:[&>:nth-child(2)]:col-[3/4] sm:[&>:nth-child(3)]:col-[4/5] sm:[&>:nth-child(4)]:col-[5/6]"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Uniform" ? (
              <span
                aria-current="page"
                className="flex items-center self-center px-1.5 transition-all motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-center max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:absolute sm:justify-self-center sm:px-3 sm:py-2"
                key={site.name}
              >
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
                className="flex items-center self-center px-1.5 transition-all hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-center max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:absolute sm:justify-self-center sm:px-3 sm:py-2"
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
