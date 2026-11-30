import { HeaderMenu, HeaderMenuLink } from "@package/header/menu";

export default function SectionsMenu() {
  return (
    <HeaderMenu label="Sections">
      <HeaderMenuLink href="#">Editorial desk</HeaderMenuLink>
      <HeaderMenuLink href="#">Latest edition</HeaderMenuLink>
      <HeaderMenuLink href="#">Correspondence</HeaderMenuLink>
    </HeaderMenu>
  );
}
export type SectionsMenu = typeof SectionsMenu;
