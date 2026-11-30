import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import { HeaderMenu, HeaderMenuLink } from "@packages/header/menu";
import Logo from "@packages/logo";
import SitesNav from "@packages/sites-nav";

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-0 z-20 border-be border-white/25 bg-black">
        <div className="flex min-h-16 items-stretch gap-3 ps-6 sm:ps-10 lg:ps-16">
          <>
            <div className="w-40" />
            <HandoffElement
              className="flex items-center gap-2 self-center text-xl font-normal tracking-tight sm:gap-3 sm:text-2xl"
              data-handoff-id="header-logo"
            >
              <span className="grid size-8 shrink-0 place-items-center sm:size-9">
                <Logo />
              </span>
              Whiskey
            </HandoffElement>
          </>
          <nav
            aria-label="Radio menu"
            className="flex items-center gap-3 pe-4 font-sans text-xs sm:gap-7 sm:pe-8 sm:text-sm"
          >
            <HeaderMenu className="z-50 font-sans" label="Tuner">
              <HeaderMenuLink href="#">Night frequency</HeaderMenuLink>
              <HeaderMenuLink href="#">Coastal relay</HeaderMenuLink>
              <HeaderMenuLink href="#">Weather channel</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu className="z-50 font-sans" label="Stations">
              <HeaderMenuLink href="#">North station</HeaderMenuLink>
              <HeaderMenuLink href="#">South station</HeaderMenuLink>
              <HeaderMenuLink href="#">Local station</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu className="z-50 font-sans" label="Broadcasts">
              <HeaderMenuLink href="#">Live sessions</HeaderMenuLink>
              <HeaderMenuLink href="#">Upcoming shows</HeaderMenuLink>
              <HeaderMenuLink href="#">Past recordings</HeaderMenuLink>
            </HeaderMenu>
          </nav>
        </div>
      </SharedHeader>
      <SitesNav className="flex h-24 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-serif-regular) text-2xl font-normal tracking-tight italic sm:gap-4 sm:px-10 sm:text-4xl lg:px-16">
        {(site) =>
          site.name === "Whiskey" ? (
            <span
              aria-current="page"
              className="px-3 py-2 underline"
              key={site.name}
            >
              <HandoffElement
                className="items-[inherit] inline-flex gap-[inherit]"
                data-handoff-id={`site-nav-link-${site.name}`}
              >
                {site.name}
              </HandoffElement>
            </span>
          ) : (
            <HandoffLink
              className="px-3 py-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              data-handoff-id={`site-nav-link-${site.name}`}
              href={site.href}
              key={site.name}
            >
              {site.name}
            </HandoffLink>
          )
        }
      </SitesNav>
    </>
  );
}
