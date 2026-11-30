"use client";

import React from "react";
import HandoffElement from "./handoff-element";
import type {} from "./handoff-elements.d.ts";

export default function HandoffLink(props: {
  "aria-current"?: React.AriaAttributes["aria-current"];
  children: React.ReactNode;
  className?: string;
  href: string;
  viewTransitionName: string;
}) {
  async function handleHandoff(
    event:
      | React.MouseEvent<HTMLAnchorElement>
      | React.TouchEvent<HTMLAnchorElement>,
  ) {
    console.debug("Handoff event triggered:", {
      event,
      viewTransitionName: props.viewTransitionName,
    });
  }

  return (
    <handoff-link
      aria-current={props["aria-current"]}
      className={props.className}
      data-handoff-link
      href={props.href}
      onClick={handleHandoff}
      onTouchStart={handleHandoff}
    >
      <HandoffElement
        className="inline-flex items-[inherit] gap-[inherit]"
        viewTransitionName={props.viewTransitionName}
      >
        {props.children}
      </HandoffElement>
    </handoff-link>
  );
}
export type HandoffLink = typeof HandoffLink;
