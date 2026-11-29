import Logo from "logo";
import Link from "next/link";

export default function Header({ guide = false }) {
  return (
    <>
      <header className="sticky inset-bs-0 z-10 border-be border-white/25 bg-black">
        <div
          className="flex h-20 items-center px-6 data-guide:max-w-362"
          data-guide={guide || undefined}
        >
          <div className="w-20" />
          <Link
            className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4 [&_svg]:[view-transition-name:vercel-triangle]"
            href="/"
          >
            <Logo />
            <div data-transition-key="site-name">Victor</div>
          </Link>
          <div className="w-10" />
          <nav
            aria-label="Uniform navigation"
            className="flex items-center gap-7 text-sm font-semibold"
          >
            <Link
              className="hidden hover:underline focus-visible:underline sm:inline"
              data-handoff-fade-in=""
              data-handoff-fade-out=""
              href="/guide"
            >
              Lorem Ipsum
            </Link>
          </nav>
        </div>
      </header>
      <nav
        aria-label="Sites"
        className="flex h-20 items-center gap-2 border-be border-white/25 px-6 text-xs *:px-3 *:py-2 sm:gap-4 [&>a:hover]:underline [&>a[aria-current=true]]:font-bold"
      >
        <Link data-handoff-link="" href="https://uniform.localhost/">
          Uniform
        </Link>
        <Link aria-current="true" href="/">
          Victor
        </Link>
        <Link data-handoff-link="" href="https://whiskey.localhost/">
          Whiskey
        </Link>
      </nav>
    </>
  );
}
