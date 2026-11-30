"use client";

import type React from "react";

export default function HandoffElement(props: {
  children: React.ReactNode;
  className?: string;
  "data-handoff-id": string;
}) {
  return (
    <span
      className={props.className}
      data-handoff-element
      data-handoff-id={props["data-handoff-id"]}
      is="handoff-element"
    >
      {props.children}
    </span>
  );
}
export type HandoffElement = typeof HandoffElement;
