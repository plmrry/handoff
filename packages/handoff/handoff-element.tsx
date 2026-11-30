"use client";

import type React from "react";
import useHandoffElement from "./use-handoff-element";

export default function HandoffElement(props: {
  as?: "div" | "span";
  children: React.ReactNode;
  className?: string;
  transitionKey: string;
}) {
  const Element = props.as ?? "div";
  const ref = useHandoffElement(props.transitionKey);

  return (
    <Element className={`handoff-element ${props.className}`} ref={ref}>
      {props.children}
    </Element>
  );
}
export type HandoffElement = typeof HandoffElement;
