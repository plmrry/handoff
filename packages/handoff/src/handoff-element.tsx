"use client";

import type React from "react";
import type { HandoffStyle } from "./handoff-fragment";
import { handoffStyleProperties } from "./handoff-fragment";

const transferableStyles = Object.keys(
  handoffStyleProperties,
) as HandoffStyle[];

export default function HandoffElement(props: {
  "aria-label"?: string;
  artwork?: { current?: string; variants: Record<string, React.ReactNode> };
  axis: "block" | "inline";
  children?: React.ReactNode;
  className?: string;
  "data-handoff-box"?: boolean;
  "data-handoff-id": string;
  style?: React.CSSProperties;
  transfer?: Partial<
    Record<"artwork" | "bounds" | "text" | HandoffStyle, boolean>
  >;
  transferAll?: boolean;
}) {
  const transfer = props.transfer;
  const transferAll = props.transferAll;
  const artwork = props.artwork;
  const transferStyles = transferableStyles
    .filter((property) => transferAll || transfer?.[property])
    .join(" ");

  return (
    <span
      aria-label={props["aria-label"]}
      className={props.className}
      data-handoff-artwork={artwork?.current}
      data-handoff-axis={props.axis}
      data-handoff-box={props["data-handoff-box"] || undefined}
      data-handoff-element
      data-handoff-id={props["data-handoff-id"]}
      data-handoff-transfer-artwork={
        artwork && (transferAll || (transfer && (transfer.artwork ?? false)))
      }
      data-handoff-transfer-bounds={
        transferAll || (transfer && (transfer.bounds ?? false))
      }
      data-handoff-transfer-styles={transferStyles || undefined}
      data-handoff-transfer-text={
        transferAll || (transfer && (transfer.text ?? false))
      }
      is="handoff-element"
      style={props.style}
      suppressHydrationWarning
    >
      {artwork?.current ? artwork.variants[artwork.current] : props.children}
      <span
        aria-hidden="true"
        data-handoff-surface
        hidden
        inert
        is="handoff-surface"
        suppressHydrationWarning
      >
        {artwork &&
          Object.entries(artwork.variants).map(([name, variant]) => (
            <span className="block size-full" key={name} slot={name}>
              {variant}
            </span>
          ))}
      </span>
    </span>
  );
}
export type HandoffElement = typeof HandoffElement;
