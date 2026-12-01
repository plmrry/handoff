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

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-(--handoff-banner-height) z-20 border-be border-white/25 bg-black">
        <div className="site-header-row flex min-h-16 flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-xl font-normal tracking-tight sm:gap-x-5 sm:text-2xl">
          <span className="flex items-center gap-2 sm:gap-3">
            <span className="grid size-8 shrink-0 place-items-center sm:size-9">
              <HeaderLogo />
            </span>
            <HandoffElement
              axis="inline"
              data-handoff-id="header-site-name"
              transferAll
            >
              Whiskey
            </HandoffElement>
          </span>
          <nav
            aria-label="Radio menu"
            className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-7"
            data-handoff-clip-x
          >
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-tuner"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Tuner">
                <HeaderMenuItem>Night frequency</HeaderMenuItem>
                <HeaderMenuItem>Coastal relay</HeaderMenuItem>
                <HeaderMenuItem>Weather channel</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-stations"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Stations">
                <HeaderMenuItem>North station</HeaderMenuItem>
                <HeaderMenuItem>South station</HeaderMenuItem>
                <HeaderMenuItem>Local station</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-broadcasts"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Broadcasts">
                <HeaderMenuItem>Live sessions</HeaderMenuItem>
                <HeaderMenuItem>Upcoming shows</HeaderMenuItem>
                <HeaderMenuItem>Past recordings</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-demo"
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
          className="relative flex min-h-24 flex-wrap items-center justify-center gap-x-1 border-be border-white/25 font-(family-name:--font-geist-serif-regular) text-[clamp(1rem,6vw,1.5rem)] font-normal tracking-tight italic sm:gap-x-2 sm:text-4xl"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Whiskey" ? (
              <span
                aria-current="page"
                className="flex items-center justify-center px-1 py-2 sm:px-3"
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
                className="flex items-center justify-center px-1 py-2 transition-opacity hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none sm:px-3"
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
