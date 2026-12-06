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

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-14 z-20 bg-black lg:inset-bs-20">
        <div className="flex min-h-14 items-center gap-3 px-4 text-xl font-normal tracking-tight max-lg:justify-between sm:text-2xl lg:min-h-16 lg:flex-wrap lg:justify-center lg:gap-x-5 lg:gap-y-1 lg:py-2">
          <span className="flex items-center gap-2 max-lg:min-w-30 max-lg:flex-none max-lg:[font-size:var(--text-lg)] lg:gap-3">
            <span className="grid size-8 shrink-0 place-items-center sm:size-9">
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
            className="flex items-center gap-x-4 max-lg:-me-4 max-lg:min-w-0 max-lg:grow max-lg:basis-0 max-lg:justify-start max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:border-s max-lg:border-white/20 max-lg:px-4 max-lg:py-1 max-lg:[font-size:var(--text-base)] lg:flex-wrap lg:justify-center lg:gap-x-7 max-lg:[&>handoff-element]:flex-none"
            data-handoff-clip-x
          >
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-these"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="These">
                <HeaderMenuItem>Night frequency</HeaderMenuItem>
                <HeaderMenuItem>Coastal relay</HeaderMenuItem>
                <HeaderMenuItem>Weather channel</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-menus"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Menus">
                <HeaderMenuItem>North station</HeaderMenuItem>
                <HeaderMenuItem>South station</HeaderMenuItem>
                <HeaderMenuItem>Local station</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-are"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Are">
                <HeaderMenuItem>Live sessions</HeaderMenuItem>
                <HeaderMenuItem>Upcoming shows</HeaderMenuItem>
              </HeaderMenu>
            </HandoffElement>
            <HandoffElement
              axis="inline"
              className="inline-flex"
              data-handoff-id="header-menu-whiskey-fake"
              transferAll
            >
              <HeaderMenu className="z-50 font-sans" label="Fake">
                <HeaderMenuItem>Past recordings</HeaderMenuItem>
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
          className="relative flex min-h-24 items-center justify-center gap-x-1 border-be border-white/25 font-(family-name:--font-geist-serif-regular) text-[clamp(1rem,4.5vw,1.5rem)] font-normal tracking-tight italic max-sm:grid max-sm:h-13 max-sm:min-h-13 max-sm:min-w-min max-sm:grid-cols-[repeat(4,minmax(max-content,1fr))_max-content] max-sm:items-center max-sm:gap-0 max-sm:px-1.5 sm:gap-x-2 sm:text-3xl md:text-4xl"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Whiskey" ? (
              <span
                aria-current="page"
                className="flex items-center justify-center px-1.5 max-lg:min-h-11 max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:px-3 sm:py-2"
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
                className="flex items-center justify-center px-1.5 transition-opacity hover:opacity-70 hover:*:underline hover:*:decoration-wavy focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none max-lg:min-h-11 max-sm:justify-self-stretch max-sm:whitespace-nowrap sm:px-3 sm:py-2"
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
