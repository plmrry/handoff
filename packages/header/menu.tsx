"use client";

import { Menu } from "@base-ui/react/menu";
import type React from "react";
import "./menu.css";

export function HeaderMenu(props: {
  children: React.ReactNode;
  className?: string;
  demo?: boolean;
  label: React.ReactNode;
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        data-demo={props.demo || undefined}
        className="header-menu-trigger min-h-11 cursor-pointer whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white data-demo:text-orange-400 motion-safe:data-demo:animate-pulse"
      >
        {props.label}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          className={props.className ?? "z-50"}
          sideOffset={8}
        >
          <Menu.Popup className="max-w-[calc(100vw-2rem)] min-w-52 border border-white/40 bg-black p-1 text-sm text-white shadow-lg outline-none">
            {props.children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export type HeaderMenu = typeof HeaderMenu;

export function HeaderMenuItem(props: { children: React.ReactNode }) {
  return (
    <Menu.Item
      className="block cursor-pointer px-3 py-2.5 outline-none data-highlighted:bg-white/15 data-highlighted:underline"
      closeOnClick
    >
      {props.children}
    </Menu.Item>
  );
}
export type HeaderMenuItem = typeof HeaderMenuItem;

export function DemoHeaderMenu(props: { className?: string }) {
  return (
    <HeaderMenu className={props.className} demo label="This is Just a Demo">
      <HeaderMenuItem>
        These menus are part of the transition demo.
      </HeaderMenuItem>
    </HeaderMenu>
  );
}
export type DemoHeaderMenu = typeof DemoHeaderMenu;
