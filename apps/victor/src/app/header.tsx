import Logo from "logo";

export default function Header({ guide = false }) {
  return (
    <header className="sticky top-0 z-10 border-b border-white/25 bg-black">
      <div
        className="flex h-20 items-center px-6 data-guide:max-w-362"
        data-guide={guide || undefined}
      >
        <div className="w-20" />
        <a
          className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4 [&_svg]:[view-transition-name:vercel-triangle]"
          href="/"
        >
          <Logo />
          Victor
        </a>
        <div className="w-10" />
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
        </nav>
      </div>
    </header>
  );
}
