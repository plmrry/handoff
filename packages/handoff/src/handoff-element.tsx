"use client";

import type React from "react";

export default function HandoffElement(props: {
  children: React.ReactNode;
  className?: string;
  viewTransitionName: string;
}) {
  return (
    <handoff-element
      className={props.className}
      data-handoff-element
      style={{ viewTransitionName: props.viewTransitionName }}
    >
      {props.children}
    </handoff-element>
  );
}
export type HandoffElement = typeof HandoffElement;
