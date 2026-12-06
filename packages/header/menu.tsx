"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import type React from "react";
import "./menu.css";

export function HeaderMenu(props: {
  children: React.ReactNode;
  className?: string;
  label: React.ReactNode;
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap underline-offset-4 after:size-1.5 after:-translate-y-px after:rotate-45 after:border-e after:border-be hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white aria-expanded:after:translate-y-px aria-expanded:after:rotate-225">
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

export function DemoHeaderMenu() {
  return (
    <Dialog.Trigger className="flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap text-orange-400 underline-offset-4 after:size-1.5 after:-translate-y-px after:rotate-45 after:border-e after:border-be hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white aria-expanded:after:translate-y-px aria-expanded:after:rotate-225 motion-safe:animate-pulse">
      This is Just a Demo
    </Dialog.Trigger>
  );
}
export type DemoHeaderMenu = typeof DemoHeaderMenu;
