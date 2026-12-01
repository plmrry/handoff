"use client";

import React from "react";
import ReactDom from "react-dom";
import { boxHandoffKeys } from "./box-handoff-keys";
import boxLocations from "./box-locations";
import { handoffTextProperties } from "./handoff-text-properties";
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
    height: 96,
  },
  2: {
    color: "#fb923c",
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
    height: 100,
  },
  3: {
    color: "#4ade80",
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
    height: 102,
  },
  4: {
    color: "#38bdf8",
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
    height: 104,
  },
  5: {
    color: "#f472b6",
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
    height: 110,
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
    width: 146,
    height: 74,
    frame: {
      outlineColor: "#7c3aed",
      outlineStyle: "solid",
      outlineWidth: 3,
    },
    typography: {
      fontFamily: "Georgia, serif",
      fontSize: 27,
      fontStyle: "italic",
      fontWeight: 600,
    },
    labelStyle: {
      textDecorationLine: "underline",
      textDecorationStyle: "solid",
      textDecorationColor: "#6d28d9",
    },
  },
  "2": {
    color: "#fda4af",
    width: 103,
    height: 104,
    frame: {
      outlineColor: "#be123c",
      outlineStyle: "dashed",
      outlineWidth: 4,
    },
    typography: {
      fontFamily: "ui-monospace, monospace",
      fontSize: 24,
      fontWeight: 800,
      textTransform: "uppercase",
    },
    labelStyle: {
      textDecorationLine: "underline",
      textDecorationStyle: "dashed",
      textDecorationColor: "#9f1239",
    },
  },
  "3": {
    color: "#fde68a",
    width: 180,
    height: 68,
    frame: {
      outlineColor: "#a16207",
      outlineStyle: "double",
      outlineWidth: 6,
    },
    typography: {
      fontFamily: "Verdana, sans-serif",
      fontSize: 30,
      fontWeight: 500,
      letterSpacing: "0.04em",
    },
    labelStyle: {
      textDecorationLine: "none",
      textDecorationStyle: "solid",
      textDecorationColor: "#92400e",
    },
  },
  "4": {
    color: "#99f6e4",
    width: 90,
    height: 120,
    frame: {
      outlineColor: "#0f766e",
      outlineStyle: "dotted",
      outlineWidth: 4,
    },
    typography: {
      fontFamily: "system-ui",
      fontSize: 24,
      fontWeight: 900,
      textTransform: "capitalize",
    },
    labelStyle: {
      textDecorationLine: "underline",
      textDecorationStyle: "wavy",
      textDecorationColor: "#115e59",
    },
  },
  "5": {
    color: "#bfdbfe",
    width: 132,
    height: 82,
    frame: {
      outlineColor: "#1d4ed8",
      outlineStyle: "solid",
      outlineWidth: 2,
    },
    typography: {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: 28,
      fontStyle: "oblique",
      fontWeight: 700,
    },
    labelStyle: {
      textDecorationLine: "underline",
      textDecorationStyle: "double",
      textDecorationColor: "#1e40af",
    },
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
  { width: 56, height: 94 },
  { width: 94, height: 58 },
  { width: 74, height: 74 },
  { width: 66, height: 105 },
  { width: 106, height: 65 },
];

export function Boxes({
  params: paramsPromise,
}: {
  params?: PageProps<"/v2/page/[pageIndex]">["params"];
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
  let previousKey: string | undefined;
  let legacyIndex = 0;
  if (hash.startsWith("#xywh=")) {
    for (const entry of hash.slice("#xywh=".length).split("&")) {
      const [unit, keyOrCoordinates, keyedCoordinates, bounds] =
        entry.split(":");
      if (unit !== "pixels") {
        if (
          (previousKey === "branding" ||
            previousKey === "blog" ||
            previousKey === "contact") &&
          keyOrCoordinates
        ) {
          const property =
            unit === "color"
              ? unit
              : Object.hasOwn(handoffTextProperties, unit)
                ? handoffTextProperties[unit]
                : Object.hasOwn(outlineProperties, unit)
                  ? outlineProperties[unit]
                  : undefined;
          if (property) {
            try {
              const value = decodeURIComponent(keyOrCoordinates);
              if (CSS.supports(property, value)) {
                const style = previousStyles.get(previousKey) ?? {};
                style[`--old-${property}`] = value;
                previousStyles.set(previousKey, style);
              }
            } catch {}
          }
        }
        continue;
      }
      previousKey = undefined;
      const coordinates =
        keyedCoordinates === "bounds"
          ? bounds
          : (keyedCoordinates ?? keyOrCoordinates);
      const values = (coordinates ?? "").split(",").map(Number);
      const [x, y, width, height] = values;
      if (
        values.length === 4 &&
        values.every(Number.isFinite) &&
        width > 0 &&
        height > 0
      ) {
        const handoffKey =
          keyedCoordinates === undefined
            ? `box-${++legacyIndex}`
            : keyOrCoordinates;
        oldPoints.set(handoffKey, { height, width, x, y });
        previousKey = handoffKey;
      }
    }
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
        frame={handoffKey === "blog" ? blogBox?.frame : undefined}
        handoffKey={handoffKey}
        height={size.height}
        key={`${pageIndex}-${hash}-${handoffKey}`}
        fadeIn={hasHandoff && !previous}
        previous={previous}
        label={specialBox ? handoffKey : undefined}
        labelStyle={handoffKey === "blog" ? blogBox?.labelStyle : undefined}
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
          className="pointer-events-none absolute rounded-2xl bg-purple-500 opacity-30 shadow-center-5 shadow-purple-500"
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
  previous?: Rect;
  label?: string;
  labelStyle?: React.CSSProperties;
  previousStyle?: Record<string, string>;
  transferProperties?: Readonly<Record<string, boolean>>;
  typography?: React.CSSProperties;
  width: number;
  x: number;
  y: number;
}) {
  return (
    <div
      className="absolute inset-s-(--new-x) inset-bs-(--new-y) grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-purple-500 text-xs font-semibold opacity-30 shadow-center-5 shadow-purple-500 data-[has-label]:opacity-100"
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
            backgroundColor: "currentColor",
            color: props.color,
            "--tw-shadow-color": "currentColor",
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
          className="text-black"
          data-handoff-label
          style={props.labelStyle}
        >
          {props.label}
        </span>
      ) : null}
    </div>
  );
}
