import { GeistPixelGrid } from "@package/fonts/uniform";
import HandoffElement from "@package/handoff/handoff-element";
import HandoffLink from "@package/handoff/handoff-link";
import SharedHeader from "@package/header";
import { HeaderMenu, HeaderMenuLink } from "@package/header/menu";
import Logo from "@package/logo";
import SitesNav from "@package/sites-nav";

export default function Header(props) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-0 z-20 border-be border-white/25 bg-black">
        <div
          className="mx-auto flex h-20 items-center gap-4 px-6 data-guide:max-w-362"
          data-guide={props.guide || undefined}
        >
          <HandoffElement
            className={`${GeistPixelGrid.className} flex items-center gap-3 text-xl font-bold tracking-[-0.055em]`}
            data-handoff-id="header-logo"
          >
            <Logo />
            Uniform
          </HandoffElement>
          <nav
            aria-label="Uniform navigation"
            className="flex items-center gap-7 text-sm font-semibold"
          >
            <HeaderMenu label="Catalogue">
              <HeaderMenuLink href="#">Signal archive</HeaderMenuLink>
              <HeaderMenuLink href="#">Field notes</HeaderMenuLink>
              <HeaderMenuLink href="#">Dispatches</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu label="Resources">
              <HeaderMenuLink href="#">Reference library</HeaderMenuLink>
              <HeaderMenuLink href="#">Getting started</HeaderMenuLink>
              <HeaderMenuLink href="#">Examples</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu label="Community">
              <HeaderMenuLink href="#">Meetups</HeaderMenuLink>
              <HeaderMenuLink href="#">Contributors</HeaderMenuLink>
              <HeaderMenuLink href="#">Newsletter</HeaderMenuLink>
            </HeaderMenu>
          </nav>
        </div>
      </SharedHeader>
      <SitesNav className="flex h-16 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-pixel) text-lg tracking-widest uppercase sm:gap-4 sm:text-xl">
        {(site) =>
          site.name === "Uniform" ? (
            <span
              aria-current="page"
              className="px-3 py-2 underline"
              key={site.name}
            >
              {site.name}
            </span>
          ) : (
            <HandoffLink
              className="px-3 py-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              data-handoff-id="header-site-name"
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
