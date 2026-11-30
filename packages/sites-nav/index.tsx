import type React from "react";

const sites = [
  { href: "https://uniform.localhost/", name: "Uniform" },
  { href: "https://victor.localhost/", name: "Victor" },
  { href: "https://whiskey.localhost/", name: "Whiskey" },
];

export default function SitesNav(props: {
  children: (site: (typeof sites)[number]) => React.ReactNode;
  className: string;
}) {
  return (
    <nav aria-label="Sites" className={props.className}>
      {sites.map((site) => props.children(site))}
    </nav>
  );
}
export type SitesNav = typeof SitesNav;
