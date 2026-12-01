import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import HeaderLogo from "@packages/header/logo";
import {
  DemoHeaderMenu,
  HeaderMenu,
  HeaderMenuItem,
} from "@packages/header/menu";
import sites from "@packages/sites";

const menuClassName = "z-50 font-(family-name:--font-geist-mono)";

export default function Header(props: { guide?: boolean }) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-(--handoff-banner-height) z-20 border-be border-white/25 bg-black font-(family-name:--font-geist-mono)">
        <div
          className="site-header-row flex min-h-20 flex-wrap items-center px-6 data-guide:max-w-362"
          data-guide={props.guide || undefined}
        >
          <>
            <div className="hidden w-20 lg:block" />
            <span className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em]">
              <HeaderLogo />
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
            className="flex flex-wrap items-center gap-x-7 text-xl/5 font-semibold"
            data-handoff-clip-x
          >
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-sections"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Sections">
                <HeaderMenuItem>Editorial desk</HeaderMenuItem>
                <HeaderMenuItem>Latest edition</HeaderMenuItem>
                <HeaderMenuItem>Correspondence</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-editions"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Editions">
                <HeaderMenuItem>Morning edition</HeaderMenuItem>
                <HeaderMenuItem>Weekend edition</HeaderMenuItem>
                <HeaderMenuItem>Special reports</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-studio"
              transferAll
            >
              <HeaderMenu className={menuClassName} label="Studio">
                <HeaderMenuItem>Projects</HeaderMenuItem>
                <HeaderMenuItem>People</HeaderMenuItem>
                <HeaderMenuItem>Contact</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-victor-demo"
              transferAll
            >
              <DemoHeaderMenu />
            </HandoffElement>
          </nav>
        </div>
      </SharedHeader>
      <nav aria-label="Sites" className="sites-navigation">
        <HandoffElement
          axis="block"
          className="relative grid h-12 grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,8rem))_minmax(0,1fr)] border-be border-white/25 font-(family-name:--font-geist-mono) text-xs font-black tracking-widest uppercase sm:tracking-[0.3em] [&>:nth-child(1)]:col-[2/3] [&>:nth-child(2)]:col-[3/4] [&>:nth-child(3)]:col-[4/5] [&>:nth-child(4)]:col-[5/6]"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Victor" ? (
              <span
                aria-current="page"
                className="absolute flex items-center self-center justify-self-center px-3 py-2 transition-all motion-reduce:transition-none"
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
                className="absolute flex items-center self-center justify-self-center px-3 py-2 transition-all hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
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
