import { HeaderMenu, HeaderMenuLink } from "@package/header/menu";

export default function Catalogue() {
  return (
    <HeaderMenu label="Catalogue">
      <HeaderMenuLink href="#">Signal archive</HeaderMenuLink>
      <HeaderMenuLink href="#">Field notes</HeaderMenuLink>
      <HeaderMenuLink href="#">Dispatches</HeaderMenuLink>
    </HeaderMenu>
  );
}
