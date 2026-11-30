"use client";

import type React from "react";

const transferableStyles = [
  "fontFamily",
  "fontSize",
  "fontStyle",
  "fontWeight",
  "letterSpacing",
  "lineHeight",
  "textTransform",
] as const;

export default function HandoffElement(props: {
  "aria-label"?: string;
  axis: "block" | "inline";
  children: React.ReactNode;
  className?: string;
  "data-handoff-id": string;
  transfer?: {
    bounds?: boolean;
    fontFamily?: boolean;
    fontSize?: boolean;
    fontStyle?: boolean;
    fontWeight?: boolean;
    letterSpacing?: boolean;
    lineHeight?: boolean;
    text?: boolean;
    textTransform?: boolean;
  };
  transferAll?: boolean;
}) {
  const transfer = props.transfer;
  const transferAll = props.transferAll;
  const transferStyles = transferableStyles
    .filter((property) => transferAll || transfer?.[property])
    .join(" ");

  return (
    <span
      aria-label={props["aria-label"]}
      className={props.className}
      data-handoff-axis={props.axis}
      data-handoff-element
      data-handoff-id={props["data-handoff-id"]}
      data-handoff-transfer-bounds={
        transferAll || (transfer && (transfer.bounds ?? false))
      }
      data-handoff-transfer-styles={transferStyles || undefined}
      data-handoff-transfer-text={
        transferAll || (transfer && (transfer.text ?? false))
      }
      is="handoff-element"
      suppressHydrationWarning
    >
      {props.children}
      <span
        aria-hidden="true"
        data-handoff-surface
        hidden
        inert
        is="handoff-surface"
        suppressHydrationWarning
      />
    </span>
  );
}
export type HandoffElement = typeof HandoffElement;
