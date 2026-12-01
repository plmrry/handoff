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
  // const viewTransitionARef = React.useRef(null);
  // const viewTransitionBRef = React.useRef(null);
  const searchParams = useSearchParams();

  const [rects, setRects] = React.useState<Rect[]>([]);

  const perfHandler = React.useMemo(() => {
    if (typeof window === "undefined") return undefined;
    return class PerfHandler {
      static get controller() {
        return this._controller;
      }
      private static _controller: AbortController = new AbortController();
      static abort(reason: string) {
        this._controller.abort(reason);
        this._controller = new AbortController();
        return this._controller;
      }
      static mark(string: string) {
        performance.mark(string);
        const controller = this.abort(
          "New mark call happened before the previous one could complete",
        );
        void window.scheduler
          .postTask(
            () => {
              const performanceEntries = performance.getEntriesByType("mark");
              console.table(
                [...performanceEntries].map(
                  (p) => ({
                    name: p.name,
                    startTime: p.startTime,
                  }),
                  ["name", "startTime"],
                ),
              );
            },
            {
              delay: 1_000,
              signal: controller.signal,
            },
          )
          .catch(() => {});
      }
    };
  }, []);

  const mutationObserver = React.useMemo<MutationObserver | undefined>(() => {
    if (typeof window === "undefined") return;
    return new MutationObserver((mutationList) => {
      console.log("MutationObserver triggered with mutations:", mutationList);
      perfHandler?.mark("mutation-observer-triggered");
    });
  }, [perfHandler]);

  React.useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const url = new URL(window.location.href);
    const hash = url.hash?.replace(/^#xywh=/, "");
    if (!hash) return undefined;
    url.hash = "";
    history.replaceState(history.state, "", url);
    const split = hash.split("&");

    queueMicrotask(() => {
      ReactDom.flushSync(() => {
        setRects([]);
      });
    });

    const rects: Rect[] = [];

    for (const string of split) {
      const numbers = string
        .replace(/^pixel:/, "")
        .split(",")
        .map(Number);

      const [x, y, width, height] = numbers;

      rects.push({ height, width, x, y });
    }

    queueMicrotask(() => {
      ReactDom.flushSync(() => {
        setRects(rects);
      });
    });
  }, [searchParams]);

  React.useEffect(() => {
    perfHandler?.mark("search-params-change");
  }, [perfHandler, searchParams]);

  React.useEffect(() => {
    const controller = new AbortController();

    function log(type, detail) {
      console.log(`[${type}]`, location.href, detail);
      perfHandler?.mark(`navigation-event-${type}`);
    }

    function listen(target, types) {
      for (const type of types) {
        target?.addEventListener(type, (event) => log(type, event), {
          signal: controller.signal,
        });
      }
    }
    listen(window.navigation, [
      "navigate",
      "currententrychange",
      "navigatesuccess",
      "navigateerror",
    ]);

    listen(window, [
      "popstate",
      "hashchange",
      "pagehide",
      "pageshow",
      "pageswap",
      "pagereveal",
      "load",
      "beforeunload",
    ]);

    listen(window.document, ["DOMContentLoaded", "visibilitychange"]);

    return () => {
      controller.abort("Unmount");
    };
  }, [perfHandler]);

  React.useEffect(() => {
    if (!rects?.length) return;
    perfHandler?.mark("rects-change");
  }, [perfHandler, rects]);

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
            href={`/#xywh=${pixelStrings}`}
            key={pixelStrings}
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
