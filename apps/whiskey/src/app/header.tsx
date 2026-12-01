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

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-20 z-20 border-be border-white/25 bg-black">
        <div className="flex min-h-16 flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-xl font-normal tracking-tight sm:gap-x-5 sm:text-2xl">
          <span className="flex items-center gap-2 sm:gap-3">
            <span className="grid size-8 shrink-0 place-items-center sm:size-9">
              <HandoffElement axis="inline" data-handoff-id="header-logo">
                <Logo />
              </HandoffElement>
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
              <DemoHeaderMenu className="z-50 font-sans" />
            </HandoffElement>
          </nav>
        </div>
      </SharedHeader>
      <nav aria-label="Sites">
        <HandoffElement
          axis="block"
          className="flex h-24 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-serif-regular) text-2xl font-normal tracking-tight italic *:flex *:items-center sm:gap-4 sm:px-10 sm:text-4xl lg:px-16"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Whiskey" ? (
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
