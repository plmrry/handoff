import type React from "react";

export default function HandoffElement(props: {
  as?: "div" | "span";
  children: React.ReactNode;
  transitionKey: string;
}) {
  const Element = props.as ?? "div";

  return (
    <Element data-transition-key={props.transitionKey}>{props.children}</Element>
  );
}
export type HandoffElement = typeof HandoffElement;
