import Logo from "logo";
import Catalogue from "./catalogue";

export default function Header({ guide = false }) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/25 bg-black">
        <div
          className="mx-auto flex h-20 items-center justify-between px-6 data-guide:max-w-362"
          data-guide={guide || undefined}
        >
          <a
            className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:[&_svg]:[view-transition-name:vercel-triangle]"
            href="/"
          >
            <Logo />
            <div data-transition-key="site-name">Uniform</div>
          </a>
          <nav
            aria-label="Uniform navigation"
            className="flex items-center gap-7 text-sm font-semibold"
          >
            <a
              className="hidden hover:underline focus-visible:underline sm:inline"
              href="/guide"
            >
              Transition guide
            </a>
            <Catalogue />
          </nav>
        </div>
      </header>
      <nav
        aria-label="Sites"
        className="flex h-20 items-center gap-2 border-b border-white/25 px-6 text-xs *:px-3 *:py-2 sm:gap-4 [&>a:hover]:underline [&>a[aria-current=true]]:font-bold"
      >
        <a aria-current="true" href="/">
          Uniform
        </a>
        <a data-handoff-link="" href="https://victor.localhost/">
          Victor
        </a>
        <a data-handoff-link="" href="https://whiskey.localhost/">
          Whiskey
        </a>
      </nav>
    </>
  );
}
