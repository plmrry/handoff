"use client";

import * as d3 from "d3";
import { useSearchParams } from "next/navigation";
import type {} from "observable-polyfill";
import React from "react";
import ReactDom from "react-dom";
import boxLocations from "./box-locations";

interface Point {
  x: number;
  y: number;
}

interface Rect extends Point {
  height: number;
  width: number;
}

export function Boxes({
  params: paramsPromise,
}: {
  params?: PageProps<"/v2/page/[pageIndex]">["params"];
}) {
  React.use(ReactDom.browser("Browser only."));

  const params = paramsPromise ? React.use(paramsPromise) : undefined;

  const pageIndex = params?.pageIndex ? Number(params.pageIndex) : undefined;

  const newPoints = pageIndex ? boxLocations[pageIndex] : [];

  const [oldPoints, setOldPoints] = React.useState<Rect[] | undefined>(
    undefined,
  );

  const searchParams = useSearchParams();

  const getBigObservable = React.useCallback<() => Observable<string[]>>(() => {
    if (typeof window === "undefined") return Observable.from<string[]>([]);
    const bigObservable = window
      .when("searchparamschange")
      .map((event) => {
        console.debug(`[BigObservable] Processing hash change:`, event);
        const url = new URL(window.location.href);
        const hash = url.hash?.replace(/^#xywh=/, "");
        return hash ? hash.split("&") : [];
      })
      .inspect({
        complete() {
          console.debug(`[BigObservable] Completed.`);
        },
        error(error) {
          console.error(`[BigObservable] Error:`, error);
        },
        next(value) {
          console.debug(`[BigObservable] Next value received:`, value);
        },
        subscribe() {
          console.debug(`[BigObservable] Subscribed.`);
        },
      });
    return bigObservable;
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    const observable = getBigObservable().map((split) => {
      const rects: Rect[] = [];
      for (const string of split) {
        const numbers = string
          .replace(/^percent:/, "")
          .split(",")
          .map(Number);
        const [x, y, width, height] = numbers;
        rects.push({ height, width, x, y });
      }
      return rects;
    });

    observable.subscribe(
      {
        next(rects: Rect[]) {
          console.debug(`[BigObservable] Rects:`, rects);
          React.startTransition(() => {
            setOldPoints(rects);
          });
        },
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [getBigObservable]);

  React.useEffect(() => {
    document.dispatchEvent(
      new CustomEvent("searchparamschange", {
        bubbles: true,
        detail: { searchParams: searchParams.toString() },
      }),
    );
  }, [searchParams]);

  const xColumns = 4;
  const yRows = 2;

  const rowScale = (index) => {
    const row = Math.floor(index / xColumns);
    return row;
  };

  const columnScale = (index) => {
    const column = index % xColumns;
    return column;
  };

  const xSpread = 30;
  const ySpread = 20;

  const xScaleNewPoint = d3.scalePoint(
    d3.range(xColumns),
    [-xSpread, +xSpread].map((d) => d + 50),
  );

  const yScaleNewPoint = d3.scaleOrdinal(
    d3.range(yRows),
    [-ySpread, +ySpread].map((d) => d + 50),
  );

  return (
    <section className="relative aspect-video w-[70dvw] rounded-2xl p-4 ring-4 ring-fuchsia-600/20">
      {oldPoints
        ? oldPoints.map(({ height, width, x, y }, index) => {
            const newPoint = {
              x: xScaleNewPoint(columnScale(index)) || 0,
              y: yScaleNewPoint(rowScale(index)) || 0,
            };
            return (
              <React.Fragment
                key={`fragment-${index}-${x}-${y}-${width}-${height}`}
              >
                <OldBox
                  height={height}
                  index={index}
                  newPoint={newPoint}
                  oldPoint={{ x, y }}
                  width={width}
                ></OldBox>
              </React.Fragment>
            );
          })
        : null}
    </section>
  );
}
export type Boxes = typeof Boxes;

const boxStaggerClasses = [
  "box-delay-0",
  "box-delay-34",
  "box-delay-9",
  "box-delay-51",
  "box-delay-17",
  "box-delay-60",
  "box-delay-26",
  "box-delay-43",
];

function OldBox(props: {
  height: number;
  index: number;
  newPoint: Point;
  oldPoint: Point;
  width: number;
}) {
  const distance = {
    dx: props.newPoint.x - props.oldPoint.x,
    dy: props.newPoint.y - props.oldPoint.y,
  };

  return (
    <React.ViewTransition
      default={boxStaggerClasses[props.index % boxStaggerClasses.length]}
    >
      <div
        className="absolute inset-s-(--new-x) inset-bs-(--new-y) grid h-(--height) w-(--width) -translate-x-1/2 -translate-y-1/2 animate-pulse cursor-pointer place-items-center rounded-2xl text-background shadow-center-5 shadow-neutral-700 data-state-old:inset-s-(--old-x) data-state-old:inset-bs-(--old-y) data-state-old:bg-neutral-600"
        data-dx={distance.dx}
        data-dy={distance.dy}
        data-state-old
        style={{
          ["--height" as keyof React.CSSProperties]: `${props.height}px`,
          ["--new-x" as keyof React.CSSProperties]: `${props.newPoint.x}%`,
          ["--new-y" as keyof React.CSSProperties]: `${props.newPoint.y}%`,
          ["--old-x" as keyof React.CSSProperties]: `${props.oldPoint.x}%`,
          ["--old-y" as keyof React.CSSProperties]: `${props.oldPoint.y}%`,
          ["--width" as keyof React.CSSProperties]: `${props.width}px`,
        }}
      ></div>
    </React.ViewTransition>
  );
}
type OldBox = typeof OldBox;
