"use client";

import Link from "next/link";
import React from "react";
import HandoffElement from "./handoff-element";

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
    console.debug("Handoff event triggered:", { event, viewTransitionName: props.viewTransitionName });
  }

  return (
    <Link
      aria-current={props["aria-current"]}
      className={props.className}
      href={props.href}
      onClick={handleHandoff}
      onTouchStart={handleHandoff}
      prefetch={true}
    >
      <HandoffElement
        as="span"
        className="inline-flex items-[inherit] gap-[inherit]"
        viewTransitionName={props.viewTransitionName}
      >
        {props.children}
      </HandoffElement>
    </Link>
  );
}
export type HandoffLink = typeof HandoffLink;
