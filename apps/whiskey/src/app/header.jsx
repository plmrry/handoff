import SharedHeader from "header";
import { HeaderMenu, HeaderMenuLink } from "header/menu";
import Logo from "logo";
import Link from "next/link";
import SitesNav from "sites-nav";

export default function Header() {
  return (
    <SharedHeader
      brand={
        <>
          <div className="w-40" />
          <Link
            className="flex items-center gap-2 self-center text-xl font-normal tracking-tight underline-offset-4 hover:underline sm:gap-3 sm:text-2xl"
            href="/"
            prefetch={true}
          >
            <span className="grid size-8 shrink-0 place-items-center sm:size-9">
              <Logo />
            </span>
            <span data-transition-key="site-name">Whiskey</span>
          </Link>
        </>
      }
      navigationClassName="flex items-center gap-3 pe-4 font-sans text-xs sm:gap-7 sm:pe-8 sm:text-sm"
      navigationLabel="Radio menu"
      rowClassName="flex min-h-16 items-stretch gap-3 ps-6 sm:ps-10 lg:ps-16"
      sites={
        <SitesNav
          className="flex h-24 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-serif-regular) text-2xl font-normal tracking-tight italic sm:gap-4 sm:px-10 sm:text-4xl lg:px-16"
          current="Whiskey"
        />
      }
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
    </SharedHeader>
  );
}
