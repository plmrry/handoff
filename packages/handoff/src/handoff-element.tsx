"use client";

import type { HandoffStyle } from "@packages/handoff-hash-codec";
import { handoffStyleProperties } from "@packages/handoff-hash-codec";
import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "handoff-element": React.HTMLAttributes<HTMLElement>;
      "handoff-surface": React.HTMLAttributes<HTMLElement>;
    }
  }
}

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

  function transfers(field: "artwork" | "bounds" | "text") {
    if (transferAll) return "true";
    if (transfer) return String(transfer[field] ?? false);
  }

  return (
    <handoff-element
      aria-label={props["aria-label"]}
      className={props.className}
      data-handoff-artwork={artwork?.current}
      data-handoff-axis={props.axis}
      data-handoff-box={props["data-handoff-box"] || undefined}
      data-handoff-element
      data-handoff-id={props["data-handoff-id"]}
      data-handoff-transfer-artwork={artwork && transfers("artwork")}
      data-handoff-transfer-bounds={transfers("bounds")}
      data-handoff-transfer-styles={transferStyles || undefined}
      data-handoff-transfer-text={transfers("text")}
      style={props.style}
      suppressHydrationWarning
    >
      {artwork?.current ? artwork.variants[artwork.current] : props.children}
      <handoff-surface
        aria-hidden="true"
        data-handoff-surface
        hidden
        inert
        suppressHydrationWarning
      >
        {artwork &&
          Object.entries(artwork.variants).map(([name, variant]) => (
            <span className="block size-full" key={name} slot={name}>
              {variant}
            </span>
          ))}
      </handoff-surface>
    </handoff-element>
  );
}
export type HandoffElement = typeof HandoffElement;
