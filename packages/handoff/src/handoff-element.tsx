"use client";

import type React from "react";

export default function HandoffElement(props: {
  as?: "div" | "span";
  children: React.ReactNode;
  className?: string;
  viewTransitionName: string;
}) {
  const Element = props.as ?? "div";

  return (
    <Element
      className={props.className}
      data-handoff-element=""
      style={{ viewTransitionName: props.viewTransitionName }}
    >
      {props.children}
    </Element>
  );
}
export type HandoffElement = typeof HandoffElement;
