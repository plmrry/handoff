"use client";

import type React from "react";
import { useDemoMode } from "./use-demo-mode";

export default function DemoSiteLink(props: {
  className: string;
  link: React.ComponentType<{
    children: React.ReactNode;
    className: string;
    "data-handoff-id": string;
    href: string;
    transferAll: boolean;
  }>;
  site: { href: string; name: string };
}) {
  const mode = useDemoMode();

  return (
    <props.link
      className={props.className}
      data-handoff-id={`site-nav-link-${props.site.name.toLowerCase()}`}
      href={new URL(mode?.value ?? "/snappy", props.site.href).href}
      transferAll
    >
      {props.site.name}
    </props.link>
  );
}
export type DemoSiteLink = typeof DemoSiteLink;
