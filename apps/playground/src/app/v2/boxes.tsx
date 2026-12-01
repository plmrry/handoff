"use client";

import { useSearchParams } from "next/navigation";
import React from "react";
import ReactDom from "react-dom";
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
    index: 1,
    typography: {
      fontFamily: "system-ui",
      fontSize: 18,
      fontStyle: "normal",
      fontWeight: 700,
      letterSpacing: "0.02em",
      lineHeight: 1.2,
      textTransform: "lowercase",
    },
    width: 100,
    height: 68,
  },
  2: {
    color: "#fb923c",
    index: 6,
    typography: {
      fontFamily: "Georgia, serif",
      fontSize: 19,
      fontStyle: "italic",
      fontWeight: 600,
      letterSpacing: "0.04em",
      lineHeight: 1.35,
      textTransform: "capitalize",
    },
    width: 110,
    height: 94,
  },
  3: {
    color: "#4ade80",
    index: 5,
    typography: {
      fontFamily: "ui-monospace, monospace",
      fontSize: 17,
      fontStyle: "oblique 6deg",
      fontWeight: 800,
      letterSpacing: "0.08em",
      lineHeight: 1.15,
      textTransform: "uppercase",
    },
    width: 104,
    height: 112,
  },
  4: {
    color: "#38bdf8",
    index: 0,
    typography: {
      fontFamily: "Verdana, sans-serif",
      fontSize: 20,
      fontStyle: "oblique 12deg",
      fontWeight: 500,
      letterSpacing: "-0.03em",
      lineHeight: 1.5,
      textTransform: "none",
    },
    width: 126,
    height: 65,
  },
  5: {
    color: "#f472b6",
    index: 9,
    typography: {
      fontFamily: "Trebuchet MS, sans-serif",
      fontSize: 21,
      fontStyle: "oblique 18deg",
      fontWeight: 900,
      letterSpacing: "0.01em",
      lineHeight: 1.4,
      textTransform: "full-size-kana",
    },
    width: 118,
    height: 78,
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

  useSearchParams();
  const hash = useBoxHash();
  const oldPoints = new Map<string, Rect>();
  let legacyIndex = 0;
  if (hash.startsWith("#xywh=")) {
    for (const entry of hash.slice("#xywh=".length).split("&")) {
      const [unit, keyOrCoordinates, keyedCoordinates, bounds] =
        entry.split(":");
      if (unit !== "pixels") continue;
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
      }
    }
  }

  return (
    <section
      className="relative aspect-video w-[70dvw] rounded-2xl p-4 ring-4 ring-fuchsia-600/20"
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
      {newPoints.map(([x, y], index) => {
        const handoffKey =
          index === brandingBox?.index ? "branding" : `box-${index + 1}`;
        const size =
          handoffKey === "branding" && brandingBox
            ? brandingBox
            : boxSizes[(index + (pageIndex ?? 0)) % boxSizes.length];
        return (
          <HandoffElement
            color={handoffKey === "branding" ? brandingBox?.color : undefined}
            handoffKey={handoffKey}
            height={size.height}
            key={`${pageIndex}-${hash}-${handoffKey}`}
            previous={oldPoints.get(handoffKey)}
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
                : undefined
            }
            typography={
              handoffKey === "branding" ? brandingBox?.typography : undefined
            }
            width={size.width}
            x={x}
            y={y}
          />
        );
      })}
    </section>
  );
}
export type Boxes = typeof Boxes;

function HandoffElement(props: {
  color?: string;
  handoffKey: string;
  height: number;
  previous?: Rect;
  transferProperties?: Readonly<Record<string, boolean>>;
  typography?: React.CSSProperties;
  width: number;
  x: number;
  y: number;
}) {
  return (
    <div
      className="absolute inset-s-(--new-x) inset-bs-(--new-y) grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-purple-500 text-xs font-semibold opacity-30 shadow-center-5 shadow-purple-500 data-[handoff-key=branding]:opacity-100"
      data-box-arrival={props.previous ? "" : undefined}
      data-current-box
      data-handoff-key={props.handoffKey}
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
          ...(props.color && {
            backgroundColor: "currentColor",
            color: props.color,
            "--tw-shadow-color": "currentColor",
          }),
          ...(props.previous && {
            "--old-height": `${props.previous.height}px`,
            "--old-width": `${props.previous.width}px`,
            "--old-x": `calc(${props.previous.x + props.previous.width / 2}px - var(--board-page-x))`,
            "--old-y": `calc(${props.previous.y + props.previous.height / 2}px - var(--board-page-y))`,
          }),
        } as React.CSSProperties
      }
    >
      {props.handoffKey === "branding" ? (
        <span className="text-black">branding</span>
      ) : null}
    </div>
  );
}
