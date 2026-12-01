"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";
import ReactDom from "react-dom";

interface Rect {
  height: number;
  width: number;
  x: number;
  y: number;
}

export function Boxes() {
  React.use(ReactDom.browser("Browser only."));

  const [navigations, setNavigations] = React.useState<number>(0);
  const searchParams = useSearchParams();

  const getRects = React.useCallback(() => {
    if (navigations === 0) return [];
    if (typeof window === "undefined") return [];
    searchParams?.has("");
    const url = new URL(window.location.href);
    const hash = url.hash?.replace(/^#xywh=/, "");
    if (!hash) return [];
    const split = hash.split("&");
    const rects: Rect[] = [];
    for (const string of split) {
      const numbers = string
        .replace(/^pixel:/, "")
        .split(",")
        .map(Number);
      const [x, y, width, height] = numbers;
      rects.push({ height, width, x, y });
    }
    return rects;
  }, [navigations, searchParams]);

  const rects = getRects();

  return (
    <>
      <div className="flex gap-10">
        {rects?.map(({ height, width, x, y }, index) => (
          <Box
            height={height}
            index={index}
            key={`${x}-${y}-${width}-${height}`}
            width={width}
            x={x}
            y={y}
          ></Box>
        ))}
      </div>
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href={`/`}
      >
        Reset
      </Link>
      {[
        [
          [100, -100],
          [150, 230],
        ],
        [
          [-100, -200],
          [-145, -320],
          [246, -134],
        ],
        [[200, -350]],
      ].map((coords: [number, number][]) => {
        const pixelStrings = coords
          .reduce((acc, [x, y]) => {
            acc.push(`pixel:${x},${y},${80},${80}`);
            return acc;
          }, [] as string[])
          .join("&");
        return (
          <Link
            className="cursor-pointer font-mono text-center rounded px-4 py-2 ring ring-amber-500"
            href={`/?boxes#xywh=${pixelStrings}`}
            key={pixelStrings}
            onNavigate={() => setNavigations((prev) => prev + 1)}
          >
            {coords.map(([x, y]) => (
              <div key={`${x}-${y}`}>
                {x}px, {y}px
              </div>
            ))}
          </Link>
        );
      })}
    </>
  );
}
export type Boxes = typeof Boxes;

function Box({
  height,
  index,
  width,
  x,
  y,
}: {
  height: number;
  index: number;
  width: number;
  x: number;
  y: number;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  const mutationObserver = React.useMemo<MutationObserver | undefined>(() => {
    if (typeof window === "undefined") return;
    return new MutationObserver((mutationList) => {
      console.log("MutationObserver triggered with mutations:", mutationList);
    });
  }, []);

  React.useEffect(() => {
    if (!ref.current) return;
    console.log(
      "ref",
      index,
      ref.current,
      ref.current?.getBoundingClientRect(),
    );
    if (mutationObserver) {
      mutationObserver.observe(ref.current, {
        attributes: true,
        childList: true,
        subtree: true,
      });
    }
    return () => {
      if (mutationObserver) {
        mutationObserver.disconnect();
      }
    };
  }, [mutationObserver, index]);

  return (
    <React.ViewTransition
      default="none"
      enter="auto"
      exit="auto"
      name={`box-${index}`}
      share="none"
      update="auto"
    >
      <div
        className="rounded-2xl shadow-center-5 shadow-amber-500 animate-pulse grid place-items-center text-background"
        ref={ref}
        style={{
          height: `${height}px`,
          // transform: `translate(${x}px, ${y}px)`,
          width: `${width}px`,
        }}
      ></div>
    </React.ViewTransition>
  );
}
type Box = typeof Box;
