"use client";

import { Menu } from "@base-ui/react/menu";
import type React from "react";

export function HeaderMenu(props: {
  children: React.ReactNode;
  className?: string;
  label: React.ReactNode;
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="group flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
        {props.label}
        <span
          aria-hidden="true"
          className="size-1.5 -translate-y-px rotate-45 border-e border-be group-aria-expanded:translate-y-px group-aria-expanded:rotate-225"
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          className={props.className ?? "z-50"}
          sideOffset={8}
        >
          <Menu.Popup className="min-w-52 max-w-[calc(100vw-2rem)] border border-white/40 bg-black p-1 text-sm text-white shadow-lg outline-none">
            {props.children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export type HeaderMenu = typeof HeaderMenu;

export function HeaderMenuLink(props: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Menu.LinkItem
      className="block cursor-pointer px-3 py-2.5 outline-none data-highlighted:bg-white/15 data-highlighted:underline"
      closeOnClick
      href={props.href}
    >
      {props.children}
    </Menu.LinkItem>
  );
}
export type HeaderMenuLink = typeof HeaderMenuLink;
