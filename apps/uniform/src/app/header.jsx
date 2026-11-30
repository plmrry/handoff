import HandoffElement from "@package/handoff/element";
import HandoffLink from "@package/handoff/link";
import SharedHeader from "@package/header";
import { HeaderMenu, HeaderMenuLink } from "@package/header/menu";
import Logo from "@package/logo";
import SitesNav from "@package/sites-nav";
import Catalogue from "./catalogue";

export default function Header(props) {
  return (
    <SharedHeader
      brand={
        <HandoffLink
          className="flex items-center gap-3 text-xl font-bold tracking-[-0.055em] focus-visible:outline-2 focus-visible:outline-offset-4"
          viewTransitionName="header-logo"
        >
          <Logo />
          <HandoffElement transitionKey="site-name">Uniform</HandoffElement>
        </HandoffLink>
      }
      guide={props.guide}
      navigationLabel="Uniform navigation"
      rowClassName="mx-auto flex h-20 items-center gap-4 px-6 data-guide:max-w-362"
      sites={
        <SitesNav
          className="flex h-16 items-center gap-2 border-be border-white/25 px-6 font-(family-name:--font-geist-pixel) text-lg tracking-widest uppercase sm:gap-4 sm:text-xl"
          current="Uniform"
        />
      }
    >
      <Catalogue />
      <HeaderMenu label="Resources">
        <HeaderMenuLink href="#">Reference library</HeaderMenuLink>
        <HeaderMenuLink href="#">Getting started</HeaderMenuLink>
        <HeaderMenuLink href="#">Examples</HeaderMenuLink>
      </HeaderMenu>
      <HeaderMenu label="Community">
        <HeaderMenuLink href="#">Meetups</HeaderMenuLink>
        <HeaderMenuLink href="#">Contributors</HeaderMenuLink>
        <HeaderMenuLink href="#">Newsletter</HeaderMenuLink>
      </HeaderMenu>
    </SharedHeader>
  );
}
