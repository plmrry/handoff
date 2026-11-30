import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import { HeaderMenu, HeaderMenuLink } from "@packages/header/menu";
import Logo from "@packages/logo";
import SitesNav from "@packages/sites-nav";

export default function Header(props: { guide?: boolean }) {
  return (
    <>
      <SharedHeader className="sticky inset-bs-0 z-20 border-be border-white/25 bg-black">
        <div
          className="flex h-20 items-center px-6 data-guide:max-w-362"
          data-guide={props.guide || undefined}
        >
          <>
            <div className="w-20" />
            <HandoffElement
              className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em]"
              data-handoff-id="header-logo"
            >
              <Logo />
              Victor
            </HandoffElement>
            <div className="w-10" />
          </>
          <nav
            aria-label="Victor navigation"
            className="flex items-center gap-7 text-sm font-semibold"
          >
            <HeaderMenu label="Sections">
              <HeaderMenuLink href="#">Editorial desk</HeaderMenuLink>
              <HeaderMenuLink href="#">Latest edition</HeaderMenuLink>
              <HeaderMenuLink href="#">Correspondence</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu label="Editions">
              <HeaderMenuLink href="#">Morning edition</HeaderMenuLink>
              <HeaderMenuLink href="#">Weekend edition</HeaderMenuLink>
              <HeaderMenuLink href="#">Special reports</HeaderMenuLink>
            </HeaderMenu>
            <HeaderMenu label="Studio">
              <HeaderMenuLink href="#">Projects</HeaderMenuLink>
              <HeaderMenuLink href="#">People</HeaderMenuLink>
              <HeaderMenuLink href="#">Contact</HeaderMenuLink>
            </HeaderMenu>
          </nav>
        </div>
      </SharedHeader>
      <SitesNav className="flex h-12 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-mono) text-xs font-black tracking-[0.3em] uppercase sm:gap-4">
        {(site) =>
          site.name === "Victor" ? (
            <span
              aria-current="page"
              className="px-3 py-2 underline"
              key={site.name}
            >
              <HandoffElement
                className="inline-flex items-[inherit] gap-[inherit]"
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
export type Header = typeof Header;
