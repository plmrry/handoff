import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import DemoSiteLink from "@packages/header/demo-site-link";
import HandoffMark from "@packages/header/logo";
import {
  DemoHeaderMenu,
  HeaderMenu,
  HeaderMenuItem,
} from "@packages/header/menu";
import Logo from "@packages/logo";
import sites from "@packages/sites";

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-14 z-20 border-be border-white/25 bg-black lg:inset-bs-20">
        <div className="mx-auto flex min-h-14 max-w-400 items-center gap-3 px-4 lg:min-h-16 lg:gap-x-4 lg:px-12">
          <span className="flex items-center gap-2 text-2xl font-semibold tracking-tight max-lg:min-w-30 max-lg:flex-none max-lg:[font-size:var(--text-lg)]">
            <HandoffElement
              artwork={{
                current: "handoff",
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
              Handoff
            </HandoffElement>
          </span>
          <nav
            aria-label="Handoff navigation"
            className="flex min-w-0 flex-1 items-center gap-x-4 overflow-x-auto overscroll-x-contain px-1 py-1"
            data-handoff-clip-x
          >
            <HandoffElement
              axis="inline"
              className="inline-flex shrink-0"
              data-handoff-id="header-menu-handoff-some"
              transferAll
            >
              <HeaderMenu label="Some">
                <HeaderMenuItem>Signals</HeaderMenuItem>
                <HeaderMenuItem>Flags</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex shrink-0"
              data-handoff-id="header-menu-handoff-menus"
              transferAll
            >
              <HeaderMenu label="Menus">
                <HeaderMenuItem>Catalogue</HeaderMenuItem>
                <HeaderMenuItem>Resources</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="ms-auto inline-flex shrink-0"
              data-handoff-id="header-menu-handoff-demo"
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
          className="relative grid h-14 grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,8rem))_minmax(0,1fr)] border-be border-white/25 font-mono text-sm max-sm:h-13 max-sm:min-h-13 max-sm:min-w-min max-sm:grid-cols-[repeat(4,minmax(max-content,1fr))] max-sm:items-center max-sm:gap-0 max-sm:px-1.5 sm:[&>:nth-child(1)]:col-[2/3] sm:[&>:nth-child(2)]:col-[3/4] sm:[&>:nth-child(3)]:col-[4/5] sm:[&>:nth-child(4)]:col-[5/6]"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Handoff" ? (
              <span
                aria-current="page"
                className="flex items-center self-center px-1.5 transition-all motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-center max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:absolute sm:justify-self-center sm:px-2 sm:py-2"
                key={site.name}
              >
                <HandoffElement
                  axis="inline"
                  className="font-semibold underline underline-offset-4"
                  data-handoff-id="site-nav-link-handoff"
                  transferAll
                >
                  {site.name}
                </HandoffElement>
              </span>
            ) : (
              <DemoSiteLink
                className="flex items-center self-center px-1.5 transition-all hover:underline focus-visible:outline-2 motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-center max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:absolute sm:justify-self-center sm:px-2 sm:py-2"
                key={site.name}
                link={HandoffLink}
                site={site}
              />
            ),
          )}
        </HandoffElement>
      </nav>
    </>
  );
}
export type Header = typeof Header;
