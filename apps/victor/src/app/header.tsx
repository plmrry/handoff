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

const menuClassName = "z-50 font-(family-name:--font-geist-mono)";

export default function Header(props: { guide?: boolean }) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-20 z-20 border-be border-white/25 bg-black font-(family-name:--font-geist-mono)">
        <div
          className="flex min-h-20 flex-wrap items-center px-6 data-guide:max-w-362"
          data-guide={props.guide || undefined}
        >
          <>
            <div className="w-20" />
            <span className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em]">
              <HandoffElement axis="inline" data-handoff-id="header-logo">
                <Logo />
              </HandoffElement>
              <HandoffElement
                axis="inline"
                data-handoff-id="header-site-name"
                transferAll
              >
                Victor
              </HandoffElement>
            </span>
            <div className="w-10" />
          </>
          <nav
            aria-label="Victor navigation"
            className="flex flex-wrap items-center gap-x-7 text-xl/5 font-semibold"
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
              <DemoHeaderMenu className={menuClassName} />
            </HandoffElement>
          </nav>
        </div>
      </SharedHeader>
      <nav aria-label="Sites">
        <HandoffElement
          axis="block"
          className="flex h-12 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-mono) text-xs font-black tracking-[0.3em] uppercase *:flex *:items-center sm:gap-4"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Victor" ? (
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
