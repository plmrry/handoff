"use client";

import * as d3 from "d3";
import { useSearchParams } from "next/navigation";
import { Subscriber } from "observable-polyfill";
import React from "react";
import ReactDom from "react-dom";

interface Point {
  x: number;
  y: number;
}

interface Rect extends Point {
  height: number;
  width: number;
}

function getResizeObservable(
  element: HTMLElement,
  subscriber: Subscriber<any>,
) {
  const logStyle = "color: hotpink";

  async function* resizeGenerator() {
    yield* new ReadableStream<any>(
      {
        cancel() {
          this.observer.disconnect();
        },
        start(controller) {
          this.observer = new ResizeObserver(async (entries: ResizeObserverEntry[]) => {
            try {
              await scheduler.postTask(
                () => {
                  if ((controller.desiredSize ?? 0) > 0) {
                    controller.enqueue(entries);
                  }
                },
                { priority: "background", signal: subscriber.signal },
              );
            } catch (error) {
              console.error("%cError processing resize entry:", logStyle, error);
            }
          });
          this.observer.observe(element, { box: "border-box" });
          subscriber.addTeardown(() => this.observer.disconnect());
        },
      },
      {
        highWaterMark: 1,
        size: (entries) => entries.length,
      },
    );
  }
  return Observable.from({
    [Symbol.asyncIterator]: resizeGenerator,
  }).inspect({
    complete() {
      console.debug("%c[ResizeObservable] Completed.", logStyle);
    },
    error(error) {
      console.error("%c[ResizeObservable] Error:", logStyle, error);
    },
    next(value) {
      console.debug("%c[ResizeObservable] Next value received:", logStyle, value);
    },
    subscribe() {
      console.debug("%c[ResizeObservable] Subscribed.", logStyle);
    },
  });
}

export function Boxes() {
  React.use(ReactDom.browser("Browser only."));

  const [oldPoints, setOldPoints] = React.useState<Rect[] | undefined>(
    undefined,
  );

  const searchParams = useSearchParams();

  const wrapperElementRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    document.dispatchEvent(
      new CustomEvent("searchparamschange", {
        bubbles: true,
        detail: { searchParams: searchParams.toString() },
      }),
    );
  }, [searchParams]);

  React.useEffect(() => {
            getResizeObservable(wrapperElementRef.current!, subscriber),
  }, []);

  const getBigObservable = React.useCallback<() => Observable<string[]>>(() => {
    if (typeof window === "undefined") return Observable.from<string[]>([]);
    if (!wrapperElementRef.current) return Observable.from<string[]>([]);
    const bigObservable = new Observable<string[]>((subscriber) => {
      const sources = [
        window.when("searchparamschange"),
        getResizeObservable(wrapperElementRef.current!, subscriber),
      ] as const;

      for (const source of sources) {
        console.debug(`[BigObservable] Subscribing to source:`, source);
        source?.subscribe(
          {
            complete: () => subscriber.complete(),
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
          void scheduler
            .postTask(
              () => {
                React.startTransition(() => {
                  setOldPoints(rects);
                });
              },
              { priority: "background", signal: controller.signal },
            )
            .catch((error) => {
              if (
                controller.signal.aborted &&
                error === controller.signal.reason
              ) {
                return;
              }
              console.error(error);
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
    <section
      className="relative aspect-video w-[70dvw] rounded-2xl p-4 ring-4 ring-fuchsia-600/20"
      ref={wrapperElementRef}
    >
      {oldPoints
        ? oldPoints.map(({ height, width, x, y }, index) => (
            <React.Fragment
              key={`fragment-${index}-${x}-${y}-${width}-${height}`}
            >
              <Box
                height={height}
                index={index}
                newPoint={{ x: xScaleNewPoint(index) || 0, y: 50 }}
                oldPoint={{ x, y }}
                width={width}
              ></Box>
              <MovingBox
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
  height: number;
  index: number;
  newPoint: Point;
  oldPoint: Point;
  width: number;
}) {
  return (
    <React.ViewTransition>
      <div
        className="absolute inset-s-(--new-x) inset-bs-1/2 grid h-(--height) w-(--width) -translate-x-1/2 -translate-y-1/2 animate-pulse cursor-pointer place-items-center rounded-2xl text-background shadow-center-5 shadow-amber-500"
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
type Box = typeof Box;

function MovingBox(props: {
  height: number;
  index: number;
  newPoint: Point;
  oldPoint: Point;
  width: number;
}) {
  const [isOld, setIsOld] = React.useState<boolean>(() => true);

  const rand = 2_000;

  const random = d3.randomNormal(rand, rand * 0.1);

  React.useEffect(() => {
    const controller = new AbortController();
    async function* ticks(controller: AbortController) {
      while (controller.signal.aborted === false) {
        const delay = Math.floor(random());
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
      for await (const _ of ticks(controller)) {
        void scheduler
          .postTask(
            () => {
              React.startTransition(() => {
                setIsOld((prev) => !prev);
              });
            },
            { priority: "background", signal: controller.signal },
          )
          .catch((error) => {
            if (
              controller.signal.aborted &&
              error === controller.signal.reason
            ) {
              return;
            }
            console.error(error);
          });
      }
    })();
    return () => {
      controller.abort("Unmounted");
    };
  }, [random]);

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
        className="absolute inset-s-(--new-x) inset-bs-(--new-y) grid h-(--height) w-(--width) -translate-x-1/2 -translate-y-1/2 animate-pulse cursor-pointer place-items-center rounded-2xl text-background shadow-center-5 shadow-fuchsia-500 data-state-old:inset-s-(--old-x) data-state-old:inset-bs-(--old-y) data-state-old:bg-pink-400"
        data-dx={distance.dx}
        data-dy={distance.dy}
        data-state-old={isOld ? true : undefined}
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
type MovingBox = typeof MovingBox;
