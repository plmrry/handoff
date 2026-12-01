import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import SharedHeader from "@packages/header";
import HeaderLogo from "@packages/header/logo";
import { DemoHeaderMenu } from "@packages/header/menu";
import sites from "@packages/sites";

export default function Header() {
  return (
    <>
      <SharedHeader className="sticky inset-bs-(--handoff-banner-height) z-20 border-be border-white/25 bg-black">
        <div className="site-header-row mx-auto flex min-h-16 max-w-400 flex-wrap items-center justify-between gap-x-4 px-5 sm:px-12">
          <span className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <HeaderLogo handoff />
            <HandoffElement
              axis="inline"
              data-handoff-id="header-site-name"
              transferAll
            >
              Handoff
            </HandoffElement>
          </span>
          <HandoffElement
            axis="inline"
            className="inline-flex"
            data-handoff-id="header-menu-handoff-demo"
            transferAll
          >
            <DemoHeaderMenu />
          </HandoffElement>
        </div>
      </SharedHeader>
      <nav aria-label="Sites" className="sites-navigation">
        <HandoffElement
          axis="block"
          className="relative grid h-14 grid-cols-[minmax(0,1fr)_repeat(4,minmax(0,8rem))_minmax(0,1fr)] border-be border-white/25 font-mono text-sm [&>:nth-child(1)]:col-[2/3] [&>:nth-child(2)]:col-[3/4] [&>:nth-child(3)]:col-[4/5] [&>:nth-child(4)]:col-[5/6]"
          data-handoff-id="sites-nav"
          transfer={{ bounds: true }}
        >
          {sites.map((site) =>
            site.name === "Handoff" ? (
              <span
                aria-current="page"
                className="absolute flex items-center self-center justify-self-center px-2 py-2 transition-all motion-reduce:transition-none"
                key={site.name}
              >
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
                className="absolute flex items-center self-center justify-self-center px-2 py-2 transition-all hover:underline focus-visible:outline-2 motion-reduce:transition-none"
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
