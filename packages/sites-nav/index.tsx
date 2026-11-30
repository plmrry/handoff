import Link from "next/link";
import React from "react";

const sites = [
  { href: "https://uniform.localhost/", name: "Uniform" },
  { href: "https://victor.localhost/", name: "Victor" },
  { href: "https://whiskey.localhost/", name: "Whiskey" },
];

export default function SitesNav(props: {
  className: string;
  current: "Uniform" | "Victor" | "Whiskey";
}) {
  return (
    <nav aria-label="Sites" className={props.className}>
      {sites.map((site) => (
        <Link
          aria-current={site.name === props.current ? "page" : undefined}
          className="px-3 py-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:underline"
          data-handoff-link={site.name === props.current ? undefined : ""}
          href={site.name === props.current ? "/" : site.href}
          key={site.name}
          prefetch={true}
        >
          {site.name}
        </Link>
      ))}
    </nav>
  );
}
export type SitesNav = typeof SitesNav;
