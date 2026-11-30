import SharedHeader from "header";
import { HeaderMenu, HeaderMenuLink } from "header/menu";
import Logo from "logo";
import Link from "next/link";
import SitesNav from "sites-nav";
import SectionsMenu from "./sections-menu";

export default function Header(props: { guide?: boolean }) {
  return (
    <SharedHeader
      brand={
        <>
          <div className="w-20" />
          <Link
            className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4 [&_svg]:[view-transition-name:header-logo]"
            href="/"
            prefetch={true}
          >
            <Logo />
            <div data-transition-key="site-name">Victor</div>
          </Link>
          <div className="w-10" />
        </>
      }
      guide={props.guide}
      navigationLabel="Victor navigation"
      rowClassName="flex h-20 items-center px-6 data-guide:max-w-362"
      sites={
        <SitesNav
          className="flex h-12 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-mono) text-xs font-black tracking-[0.3em] uppercase sm:gap-4"
          current="Victor"
        />
      }
    >
      <SectionsMenu />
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
    </SharedHeader>
  );
}
export type Header = typeof Header;
