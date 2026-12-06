"use client";

import React from "react";
import ReactDom from "react-dom";
import { boxHandoffKeys } from "./box-handoff-keys";
import { boxHashCodec, handoffTextProperties } from "./box-hash-codec";
import boxLocations from "./box-locations";
import { useBoxHash } from "./use-box-hash";

interface Point {
  x: number;
  y: number;
}

interface Rect extends Point {
  height: number;
  width: number;
}

const brandingBoxes = {
  1: {
    color: "#facc15",
    height: 96,
    index: 1,
    typography: {
      fontFamily: "system-ui",
      fontSize: 28,
      fontStyle: "normal",
      fontWeight: 700,
      letterSpacing: "0.02em",
      lineHeight: 1.2,
      textTransform: "lowercase",
    },
    width: 160,
  },
  2: {
    color: "#fb923c",
    height: 100,
    index: 6,
    typography: {
      fontFamily: "Georgia, serif",
      fontSize: 29,
      fontStyle: "italic",
      fontWeight: 600,
      letterSpacing: "0.04em",
      lineHeight: 1.35,
      textTransform: "capitalize",
    },
    width: 174,
  },
  3: {
    color: "#4ade80",
    height: 102,
    index: 5,
    typography: {
      fontFamily: "ui-monospace, monospace",
      fontSize: 27,
      fontStyle: "oblique 6deg",
      fontWeight: 800,
      letterSpacing: "0.08em",
      lineHeight: 1.15,
      textTransform: "uppercase",
    },
    width: 184,
  },
  4: {
    color: "#38bdf8",
    height: 104,
    index: 0,
    typography: {
      fontFamily: "Verdana, sans-serif",
      fontSize: 31,
      fontStyle: "oblique 12deg",
      fontWeight: 500,
      letterSpacing: "-0.03em",
      lineHeight: 1.5,
      textTransform: "none",
    },
    width: 194,
  },
  5: {
    color: "#f472b6",
    height: 110,
    index: 9,
    typography: {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: 33,
      fontStyle: "oblique 18deg",
      fontWeight: 900,
      letterSpacing: "0.01em",
      lineHeight: 1.4,
      textTransform: "full-size-kana",
    },
    width: 180,
  },
} satisfies Record<
  number,
  {
    color: string;
    height: number;
    index: number;
    typography: React.CSSProperties;
    width: number;
  }
>;

const blogBoxes = {
  "1": {
    color: "#c4b5fd",
    frame: {
      outlineColor: "#7c3aed",
      outlineStyle: "solid",
      outlineWidth: 3,
    },
    height: 74,
    labelStyle: {
      textDecorationColor: "#6d28d9",
      textDecorationLine: "underline",
      textDecorationStyle: "solid",
    },
    typography: {
      fontFamily: "Georgia, serif",
      fontSize: 27,
      fontStyle: "italic",
      fontWeight: 600,
    },
    width: 146,
  },
  "2": {
    color: "#fda4af",
    frame: {
      outlineColor: "#be123c",
      outlineStyle: "dashed",
      outlineWidth: 4,
    },
    height: 104,
    labelStyle: {
      textDecorationColor: "#9f1239",
      textDecorationLine: "underline",
      textDecorationStyle: "dashed",
    },
    typography: {
      fontFamily: "ui-monospace, monospace",
      fontSize: 24,
      fontWeight: 800,
      textTransform: "uppercase",
    },
    width: 103,
  },
  "3": {
    color: "#fde68a",
    frame: {
      outlineColor: "#a16207",
      outlineStyle: "double",
      outlineWidth: 6,
    },
    height: 68,
    labelStyle: {
      textDecorationColor: "#92400e",
      textDecorationLine: "none",
      textDecorationStyle: "solid",
    },
    typography: {
      fontFamily: "Verdana, sans-serif",
      fontSize: 30,
      fontWeight: 500,
      letterSpacing: "0.04em",
    },
    width: 180,
  },
  "4": {
    color: "#99f6e4",
    frame: {
      outlineColor: "#0f766e",
      outlineStyle: "dotted",
      outlineWidth: 4,
    },
    height: 120,
    labelStyle: {
      textDecorationColor: "#115e59",
      textDecorationLine: "underline",
      textDecorationStyle: "wavy",
    },
    typography: {
      fontFamily: "system-ui",
      fontSize: 24,
      fontWeight: 900,
      textTransform: "capitalize",
    },
    width: 90,
  },
  "5": {
    color: "#bfdbfe",
    frame: {
      outlineColor: "#1d4ed8",
      outlineStyle: "solid",
      outlineWidth: 2,
    },
    height: 82,
    labelStyle: {
      textDecorationColor: "#1e40af",
      textDecorationLine: "underline",
      textDecorationStyle: "double",
    },
    typography: {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: 28,
      fontStyle: "oblique",
      fontWeight: 700,
    },
    width: 132,
  },
} satisfies Record<
  number,
  {
    color: string;
    frame: React.CSSProperties;
    height: number;
    labelStyle: React.CSSProperties;
    typography: React.CSSProperties;
    width: number;
  }
>;

const contactBox = {
  color: "#a7f3d0",
  height: 82,
  typography: { fontFamily: "system-ui", fontSize: 24, fontWeight: 700 },
  width: 144,
};

const outlineProperties = {
  outlineColor: "outline-color",
  outlineStyle: "outline-style",
  outlineWidth: "outline-width",
};
const blogTransferProperties = {
  color: true,
  ...Object.fromEntries(
    Object.keys(handoffTextProperties).map((property) => [property, true]),
  ),
  ...Object.fromEntries(
    Object.keys(outlineProperties).map((property) => [property, true]),
  ),
};

const boxSizes = [
  { height: 94, width: 56 },
  { height: 58, width: 94 },
  { height: 74, width: 74 },
  { height: 105, width: 66 },
  { height: 65, width: 106 },
];

export function Boxes({
  params: paramsPromise,
}: {
  params?: Promise<{ pageIndex?: string }>;
}) {
  React.use(ReactDom.browser("Browser only."));

  const params = paramsPromise ? React.use(paramsPromise) : undefined;

  const pageIndex = params?.pageIndex ? Number(params.pageIndex) : undefined;

  const newPoints = pageIndex ? (boxLocations[pageIndex] ?? []) : [];

  const brandingBox = brandingBoxes[pageIndex ?? 0];
  const blogBox = blogBoxes[pageIndex ?? 0];
  const blogIndex = brandingBox
    ? (brandingBox.index + 1) % newPoints.length
    : undefined;
  const contactIndex = brandingBox
    ? (brandingBox.index + 2) % newPoints.length
    : undefined;
  const handoffKeys = boxHandoffKeys.get(pageIndex ?? 0) ?? [];

  const hash = useBoxHash();
  const oldPoints = new Map<string, Rect>();
  const previousStyles = new Map<string, Record<string, string>>();
  for (const [key, measurement] of boxHashCodec.read(hash)) {
    if (!measurement.bounds) continue;
    oldPoints.set(key, measurement.bounds);
    if (key !== "branding" && key !== "blog" && key !== "contact") continue;
    const style: Record<string, string> = {};
    for (const [name, value] of Object.entries(measurement.styles)) {
      if (
        name !== "color" &&
        !Object.hasOwn(handoffTextProperties, name) &&
        !Object.hasOwn(outlineProperties, name)
      )
        continue;
      const property = boxHashCodec.properties[name];
      if (CSS.supports(property, value)) style[`--old-${property}`] = value;
    }
    previousStyles.set(key, style);
  }

  const hasHandoff = oldPoints.size > 0;
  const destinationBoxes = newPoints.map(([x, y], index) => {
    const handoffKey =
      index === brandingBox?.index
        ? "branding"
        : index === blogIndex
          ? "blog"
          : index === contactIndex
            ? "contact"
            : handoffKeys[index];
    const specialBox =
      handoffKey === "branding"
        ? brandingBox
        : handoffKey === "blog"
          ? blogBox
          : handoffKey === "contact"
            ? contactBox
            : undefined;
    const size =
      specialBox ?? boxSizes[(index + (pageIndex ?? 0)) % boxSizes.length];
    const legacyKey = `box-${index + 1}`;
    const previousKey = oldPoints.has(handoffKey)
      ? handoffKey
      : specialBox
        ? undefined
        : legacyKey;
    const previous =
      previousKey === undefined ? undefined : oldPoints.get(previousKey);
    if (previousKey !== undefined) oldPoints.delete(previousKey);
    return (
      <HandoffElement
        color={specialBox?.color}
        fadeIn={hasHandoff && !previous}
        frame={handoffKey === "blog" ? blogBox?.frame : undefined}
        handoffKey={handoffKey}
        height={size.height}
        key={`${pageIndex}-${hash}-${handoffKey}`}
        label={specialBox ? handoffKey : undefined}
        labelStyle={handoffKey === "blog" ? blogBox?.labelStyle : undefined}
        previous={previous}
        previousStyle={previousStyles.get(handoffKey)}
        transferProperties={
          handoffKey === "branding"
            ? {
                color: true,
                fontFamily: true,
                fontSize: true,
                fontStyle: true,
                fontWeight: true,
                letterSpacing: true,
                lineHeight: true,
                textTransform: true,
              }
            : handoffKey === "blog"
              ? blogTransferProperties
              : handoffKey === "contact"
                ? { color: true }
                : undefined
        }
        typography={specialBox?.typography}
        width={size.width}
        x={x}
        y={y}
      />
    );
  });

  return (
    <section
      className="relative aspect-square w-[70dvw] rounded-2xl p-4 ring-4 ring-fuchsia-600/20"
      data-box-board
      ref={(board) => {
        if (!board) return;
        const rect = board.getBoundingClientRect();
        board.style.setProperty(
          "--board-page-x",
          `${rect.left + window.scrollX + board.clientLeft}px`,
        );
        board.style.setProperty(
          "--board-page-y",
          `${rect.top + window.scrollY + board.clientTop}px`,
        );
      }}
    >
      {destinationBoxes}
      {Array.from(oldPoints, ([handoffKey, rect]) => (
        <div
          aria-hidden="true"
          className="pointer-events-none invisible absolute rounded-2xl bg-purple-500 opacity-30 shadow-center-5 shadow-purple-500 motion-safe:visible motion-safe:animate-box-departure"
          data-box-departure
          key={`departure-${pageIndex}-${hash}-${handoffKey}`}
          style={{
            height: rect.height,
            left: `calc(${rect.x}px - var(--board-page-x))`,
            top: `calc(${rect.y}px - var(--board-page-y))`,
            width: rect.width,
          }}
        />
      ))}
    </section>
  );
}
export type Boxes = typeof Boxes;

function HandoffElement(props: {
  color?: string;
  fadeIn: boolean;
  frame?: React.CSSProperties;
  handoffKey: string;
  height: number;
  label?: string;
  labelStyle?: React.CSSProperties;
  previous?: Rect;
  previousStyle?: Record<string, string>;
  transferProperties?: Readonly<Record<string, boolean>>;
  typography?: React.CSSProperties;
  width: number;
  x: number;
  y: number;
}) {
  return (
    <div
      className="group/box absolute inset-s-(--new-x) inset-bs-(--new-y) grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-purple-500 text-xs font-semibold opacity-30 shadow-center-5 shadow-purple-500 data-has-label:opacity-100 motion-safe:data-box-arrival:animate-box-arrival motion-safe:data-box-enter:animate-box-enter motion-safe:data-box-arrival:data-[handoff-key=blog]:[animation-name:box-arrival,blog-outline-arrival]"
      data-box-arrival={props.previous ? "" : undefined}
      data-box-enter={props.fadeIn ? "" : undefined}
      data-current-box
      data-handoff-key={props.handoffKey}
      data-has-label={props.label ? "" : undefined}
      data-transfer-properties={
        props.transferProperties &&
        Object.keys(props.transferProperties)
          .filter((property) => props.transferProperties?.[property])
          .join(" ")
      }
      style={
        {
          "--new-x": `${props.x}%`,
          "--new-y": `${props.y}%`,
          height: props.height,
          width: props.width,
          ...props.typography,
          ...props.frame,
          ...(props.color && {
            "--tw-shadow-color": "currentColor",
            backgroundColor: "currentColor",
            color: props.color,
          }),
          ...(props.previous && {
            ...props.previousStyle,
            "--old-height": `${props.previous.height}px`,
            "--old-width": `${props.previous.width}px`,
            "--old-x": `calc(${props.previous.x + props.previous.width / 2}px - var(--board-page-x))`,
            "--old-y": `calc(${props.previous.y + props.previous.height / 2}px - var(--board-page-y))`,
          }),
        } as React.CSSProperties
      }
    >
      {props.label ? (
        <span
          className="text-black motion-safe:group-data-box-arrival/box:animate-handoff-label-arrival motion-safe:group-[[data-box-arrival][data-handoff-key=blog]]/box:[animation-name:handoff-label-arrival,blog-decoration-arrival]"
          data-handoff-label
          style={props.labelStyle}
        >
          {props.label}
        </span>
      ) : null}
    </div>
  );
}
