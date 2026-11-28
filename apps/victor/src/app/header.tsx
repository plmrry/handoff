import Logo from "logo";
import SectionsMenu from "./sections-menu";

export default function Header() {
  return (
    <header className="@container sticky top-0 z-20 border-b border-white/25 bg-black">
      <nav
        aria-label="Editorial navigation"
        className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 font-sans text-[11px] font-medium tracking-[0.12em] uppercase sm:px-10 lg:px-16"
      >
        <SectionsMenu />
        <span
          className="pointer-events-none relative z-10 block size-5 text-white motion-safe:group-data-from-workflows:transition-[translate] motion-safe:group-data-from-workflows:duration-[320ms] motion-safe:group-data-from-workflows:ease-out motion-safe:group-data-from-workflows:starting:translate-x-[calc(34px_-_50cqw)]"
          id="masthead-logo"
        >
          <Logo />
        </span>
        <a
          className="justify-self-end whitespace-nowrap underline-offset-4 hover:underline"
          href="#directory"
        >
          Index <span aria-hidden="true">↘</span>
        </a>
      </nav>
    </header>
  );
}
