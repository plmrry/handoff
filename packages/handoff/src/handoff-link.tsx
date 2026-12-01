"use client";

import type React from "react";
import HandoffElement from "./handoff-element";

export default function HandoffLink(props: {
  "aria-current"?: React.AriaAttributes["aria-current"];
  children: React.ReactNode;
  className?: string;
  "data-handoff-id"?: string;
  href: string;
  transfer?: React.ComponentProps<typeof HandoffElement>["transfer"];
  transferAll?: boolean;
}) {
  return (
    <a
      aria-current={props["aria-current"]}
      className={props.className}
      data-handoff-link
      href={props.href}
      is="handoff-link"
    >
      {props["data-handoff-id"] ? (
        <HandoffElement
          axis="inline"
          className="items-[inherit] inline-flex gap-[inherit]"
          data-handoff-id={props["data-handoff-id"]}
          transfer={props.transfer}
          transferAll={props.transferAll}
        >
          {props.children}
        </HandoffElement>
      ) : (
        props.children
      )}
    </a>
  );
}
export type HandoffLink = typeof HandoffLink;
