import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader, { SiteNavHint } from "@packages/header";
import DemoSiteLink from "@packages/header/demo-site-link";
import HandoffMark from "@packages/header/logo";
import {
  FakeMenusHint,
  HeaderMenu,
  HeaderMenuItem,
} from "@packages/header/menu";
import Logo from "@packages/logo";
import sites from "@packages/sites";

const menuClassName = "z-50 font-(family-name:--font-geist-mono)";

export default function Header(props: { guide?: boolean }) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-14 z-20 bg-black font-(family-name:--font-geist-mono) lg:inset-bs-20">
        <div
          className="flex min-h-14 items-center px-4 data-guide:max-w-362 max-lg:justify-between max-lg:gap-3 lg:min-h-20 lg:flex-wrap lg:px-6"
          data-guide={props.guide || undefined}
        >
          <>
            <div className="hidden w-20 lg:block" />
            <span className="flex items-center gap-2 text-xl font-bold tracking-[-0.055em] max-lg:min-w-30 max-lg:flex-none max-lg:[font-size:var(--text-lg)] lg:gap-3">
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
                Victor
              </HandoffElement>
            </span>
            <div className="hidden w-10 lg:block" />
          </>
          <nav
            aria-label="Victor navigation"
            className="flex items-center gap-x-4 text-xl/5 font-semibold max-lg:-me-4 max-lg:min-w-0 max-lg:grow max-lg:basis-0 max-lg:justify-start max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:border-s max-lg:border-white/20 max-lg:px-4 max-lg:py-1 max-lg:[font-size:var(--text-base)] lg:flex-wrap lg:gap-x-7 max-lg:[&>handoff-element]:flex-none"
            data-handoff-clip-x
          >
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-three"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Three">
                <HeaderMenuItem>Editorial desk</HeaderMenuItem>
                <HeaderMenuItem>Latest edition</HeaderMenuItem>
                <HeaderMenuItem>Correspondence</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-fake"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Fake">
                <HeaderMenuItem>Morning edition</HeaderMenuItem>
                <HeaderMenuItem>Weekend edition</HeaderMenuItem>
                <HeaderMenuItem>Special reports</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-menus"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Menus">
                <HeaderMenuItem>Projects</HeaderMenuItem>
                <HeaderMenuItem>People</HeaderMenuItem>
                <HeaderMenuItem>Contact</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-fake-menus-hint"
              transferAll
            >
              <FakeMenusHint />
            </HandoffElement>
          </nav>
        </div>
        <HandoffElement
          axis="block"
          className="h-px bg-white/25"
          data-handoff-id="header-divider"
          transfer={{ bounds: true }}
        />
      </SharedHeader>
      <nav aria-label="Sites" className="max-sm:overflow-x-auto">
        <HandoffElement
          axis="block"
          className="relative grid h-12 grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,8rem))_minmax(max-content,1fr)] border-be border-white/25 font-(family-name:--font-geist-mono) text-xs font-black tracking-widest uppercase max-sm:h-13 max-sm:min-h-13 max-sm:min-w-min max-sm:grid-cols-[repeat(4,minmax(max-content,1fr))_max-content] max-sm:items-center max-sm:gap-0 max-sm:px-1.5 sm:tracking-[0.3em] sm:[&>:nth-child(1)]:col-[2/3] sm:[&>:nth-child(2)]:col-[3/4] sm:[&>:nth-child(3)]:col-[4/5] sm:[&>:nth-child(4)]:col-[5/6]"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Victor" ? (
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
              <DemoSiteLink
                className="flex items-center self-center px-1.5 transition-all hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-center max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:absolute sm:justify-self-center sm:px-3 sm:py-2"
                key={site.name}
                link={HandoffLink}
                site={site}
              />
            ),
          )}
          <SiteNavHint element={HandoffElement} />
        </HandoffElement>
      </nav>
    </>
  );
}
export type Header = typeof Header;
