"use client";

import * as d3 from "d3";
import { useSearchParams } from "next/navigation";
import type { Subscriber } from "observable-polyfill";
import React from "react";
import ReactDom from "react-dom";

interface Rect {
  height: number;
  width: number;
  x: number;
  y: number;
}

function getResizeObservable(
  element: HTMLElement,
  subscriber: Subscriber<string[]>,
) {
  return Observable.from(
    (async function* observeResize(element) {
      yield* new ReadableStream<string[]>({
        cancel() {
          this.observer.disconnect();
        },
        start(controller) {
          this.observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
              console.log("[ResizeObserver] Entry:", entry);
              controller.enqueue(["resizeobserver"]);
            }
          });
          this.observer.observe(element, { box: "border-box" });
          subscriber.addTeardown(() => this.observer.disconnect());
        },
      });
    })(element),
  );
}

export function Boxes() {
  React.use(ReactDom.browser("Browser only."));

  const [oldPoints, setOldPoints] = React.useState<Rect[] | undefined>(
    undefined,
  );

  const searchParams = useSearchParams();

  React.useEffect(() => {
    document.dispatchEvent(
      new CustomEvent("searchparamschange", {
        bubbles: true,
        detail: { searchParams: searchParams.toString() },
      }),
    );
  }, [searchParams]);

  const getBigObservable = React.useCallback<() => Observable<string[]>>(() => {
    if (typeof window === "undefined") return Observable.from<string[]>([]);
    const main = document.querySelector("main");
    if (!main) return Observable.from<string[]>([]);
    const bigObservable = new Observable<string[]>((subscriber) => {
      const sources = [[window.when("searchparamschange")]] as const;

      for (const [source] of sources) {
        source?.subscribe(
          {
            error: (error) => subscriber.error(error),
            next: () => subscriber.next([]),
          },
          { signal: subscriber.signal },
        );
      }
    })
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
        next() {
          console.debug(`[BigObservable] Next value received.`);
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
      console.debug(`[BigObservable] Hash split:`, split);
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
          queueMicrotask(() => {
            React.startTransition(() => {
              setOldPoints(rects);
            });
          });
        },
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [getBigObservable]);

  const xScaleNewPoint = d3.scalePoint(
    d3.range(oldPoints?.length || 0),
    [-30, +30].map((d) => d + 50),
  );

  return (
    <section className="ring-4 ring-fuchsia-600/20 p-4 relative rounded-2xl w-[70dvw] aspect-video">
      {oldPoints
        ? oldPoints.map(({ height, width, x, y }, index) => (
            <React.Fragment
              key={`fragment-${index}-${x}-${y}-${width}-${height}`}
            >
              <Box
                bigObservable={getBigObservable()}
                height={height}
                index={index}
                newPoint={{ x: xScaleNewPoint(index) || 0, y: 50 }}
                oldPoint={{ x, y }}
                width={width}
              ></Box>
              <MovingBox
                bigObservable={getBigObservable()}
                height={height}
                index={index}
                key={`moving-box-${index}-${x}-${y}-${width}-${height}`}
                newPoint={{ x: xScaleNewPoint(index) || 0, y: 50 }}
                oldPoint={{ x, y }}
                width={width}
              ></MovingBox>
            </React.Fragment>
          ))
        : null}
    </section>
  );
}
export type Boxes = typeof Boxes;

function Box(props: {
  bigObservable: Observable<string[]>;
  height: number;
  index: number;
  newPoint: { x: number; y: number };
  oldPoint: { x: number; y: number };
  width: number;
}) {
  return (
    <div
      className="absolute cursor-pointer rounded-2xl shadow-center-5 shadow-amber-500 animate-pulse grid place-items-center text-background inset-bs-1/2 inset-s-1/2 -translate-x-1/2 -translate-y-1/2"
      data-new-point-x={props.newPoint.x}
      data-new-point-y={props.newPoint.y}
      data-old-point-x={props.oldPoint.x}
      data-old-point-y={props.oldPoint.y}
      style={{
        height: `${props.height}px`,
        left: `${props.newPoint.x}%`,
        top: `${props.newPoint.y}%`,
        width: `${props.width}px`,
      }}
    ></div>
  );
}
type Box = typeof Box;

function MovingBox(props: {
  bigObservable?: Observable<string[]>;
  height: number;
  index: number;
  newPoint: { x: number; y: number };
  oldPoint: { x: number; y: number };
  width: number;
}) {
  const [isOld, setIsOld] = React.useState<boolean>(() => true);

  const rand = 2_000;

  const random = d3.randomNormal(rand, rand * 0.5);

  React.useEffect(() => {
    const controller = new AbortController();
    async function* ticks(controller: AbortController) {
      while (controller.signal.aborted === false) {
        const delay = Math.floor(random());
        console.debug(`Scheduling tick with delay: ${delay}`);
        try {
          yield await scheduler.postTask(
            async () => {
              return new Promise((resolve) => setTimeout(resolve, 100));
            },
            {
              delay,
              priority: "background",
              signal: controller.signal,
            },
          );
        } catch {}
      }
    }
    void (async () => {
      for await (const tick of ticks(controller)) {
        console.debug(`Tick: ${tick}`);
        queueMicrotask(() => {
          React.startTransition(() => {
            setIsOld((prev) => !prev);
          });
        });
      }
    })();
    return () => {
      controller.abort("Unmounted");
    };
  }, []);

  const distance = {
    dx: props.newPoint.x - props.oldPoint.x,
    dy: props.newPoint.y - props.oldPoint.y,
  };

  return (
    <React.ViewTransition
      default="box"
      key={`box-${props.index}-${props.oldPoint.x}-${props.oldPoint.y}`}
      name={`box-${props.index}`}
    >
      <div
        className="absolute cursor-pointer rounded-2xl shadow-center-5 shadow-fuchsia-500 animate-pulse grid place-items-center text-background inset-s-(--new-x) inset-bs-(--new-y) -translate-x-1/2 -translate-y-1/2 data-state-old:bg-pink-400 data-state-old:inset-s-(--old-x) data-state-old:inset-bs-(--old-y)"
        data-dx={distance.dx}
        data-dy={distance.dy}
        data-state-old={isOld ? true : undefined}
        style={{
          ["--new-x" as keyof React.CSSProperties]: `${props.newPoint.x}%`,
          ["--new-y" as keyof React.CSSProperties]: `${props.newPoint.y}%`,
          ["--old-x" as keyof React.CSSProperties]: `${props.oldPoint.x}%`,
          ["--old-y" as keyof React.CSSProperties]: `${props.oldPoint.y}%`,
          height: `${props.height}px`,
          width: `${props.width}px`,
        }}
      ></div>
    </React.ViewTransition>
  );
}
type MovingBox = typeof MovingBox;
