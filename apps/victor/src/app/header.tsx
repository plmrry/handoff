import HandoffElement from "@package/handoff/element";
import HandoffLink from "@package/handoff/link";
import SharedHeader from "@package/header";
import { HeaderMenu, HeaderMenuLink } from "@package/header/menu";
import Logo from "@package/logo";
import SitesNav from "@package/sites-nav";
import SectionsMenu from "./sections-menu";

export default function Header(props: { guide?: boolean }) {
  return (
    <SharedHeader
      brand={
        <>
          <div className="w-20" />
          <HandoffLink
            className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4"
            viewTransitionName="header-logo"
          >
            <Logo />
            <HandoffElement transitionKey="site-name">Victor</HandoffElement>
          </HandoffLink>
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
