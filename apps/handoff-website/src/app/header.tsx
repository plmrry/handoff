import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import HeaderLogo from "@packages/header/logo";
import { HeaderMenu, HeaderMenuLink } from "@packages/header/menu";
import sites from "@packages/sites";

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-20 z-20 border-be border-white/25 bg-black">
        <div className="mx-auto flex h-16 max-w-400 items-center justify-between px-5 sm:px-12">
          <span className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <HeaderLogo handoff />
            <HandoffElement axis="inline" data-handoff-id="header-site-name" transferAll>
              Handoff
            </HandoffElement>
          </span>
          <HandoffElement axis="inline" data-handoff-id="header-menu-handoff-demo" transferAll>
            <HeaderMenu label="Demo">
              <HeaderMenuLink href="#overview">Overview</HeaderMenuLink>
              <HeaderMenuLink href="#signal">Signal flag</HeaderMenuLink>
              <HeaderMenuLink href="#boxes">Box playground</HeaderMenuLink>
            </HeaderMenu>
          </HandoffElement>
        </div>
      </SharedHeader>
      <nav aria-label="Sites">
        <HandoffElement
          axis="block"
          className="flex min-h-14 flex-wrap items-center justify-center gap-x-1 border-be border-white/25 font-mono text-sm sm:gap-x-6"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Handoff" ? (
              <span aria-current="page" className="flex items-center px-2 py-2" key={site.name}>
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
              <HandoffLink
                className="flex items-center px-2 py-2 hover:underline focus-visible:outline-2"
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
