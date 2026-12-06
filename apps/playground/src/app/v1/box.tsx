"use client";

import * as d3 from "d3";
import { useSearchParams } from "next/navigation";
import type {} from "observable-polyfill";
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

const resizeLogStyle = "color: hotpink";

function debounceObservable(options: {
  delay: number;
  priority: TaskPriority;
}) {
  return function debounce<T>(event: T) {
    return new Observable<T>((subscriber) => {
      void scheduler
        .postTask(
          () => {
            subscriber.next(event);
            subscriber.complete();
          },
          {
            delay: options.delay,
            priority: options.priority,
            signal: subscriber.signal,
          },
        )
        .catch((error) => {
          if (!subscriber.signal.aborted) {
            subscriber.error(error);
          }
        });
    });
  };
}

function randomDelayObservable(_delay: number) {
  return function delayValue<T>(value: T) {
    return new Observable<T>(async (subscriber) => {
      // await new Promise((resolve) => setTimeout(resolve, 1));
      subscriber.next(value);
    });
  };
}

function getResizeObservable(element: HTMLElement) {
  const resizeObservable = new Observable((subscriber) => {
    const observer = new ResizeObserver((entries) => {
      if (subscriber.signal.aborted) {
        console.error(
          "%c[ResizeObservable] Aborted.",
          resizeLogStyle,
          subscriber.signal.reason,
        );
        observer.disconnect();
        return;
      }
      subscriber.next(entries);
    });
    subscriber.addTeardown(() => observer.disconnect());
    observer.observe(element, { box: "border-box" });
  })
    .switchMap(debounceObservable({ delay: 200, priority: "background" }))
    .inspect({
      complete() {
        console.debug("%c[ResizeObservable] Completed.", resizeLogStyle);
      },
      error(error) {
        console.error("%c[ResizeObservable] Error:", resizeLogStyle, error);
      },
      next(value) {
        console.debug(
          "%c[ResizeObservable] Next value received:",
          resizeLogStyle,
          value,
        );
        console.count(`[ResizeObservable]`);
      },
      subscribe() {
        console.debug("%c[ResizeObservable] Subscribed.", resizeLogStyle);
      },
    });
  return resizeObservable;
}

function getSecondsObservable() {
  let count = 0;
  const delay = 2_000;
  async function* ticksGenerator() {
    while (true) {
      yield await scheduler.postTask(() => count++, {
        delay,
        priority: "background",
      });
    }
  }
  return Observable.from({ [Symbol.asyncIterator]: ticksGenerator });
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
    if (wrapperElementRef.current === null) return;
    const abortController = new AbortController();
    const observable = getResizeObservable(wrapperElementRef.current);
    observable.subscribe(
      {
        complete() {
          console.debug(`%c[ResizeObservable] Completed.`, resizeLogStyle);
        },
        error(error) {
          console.error(`%c[ResizeObservable] Error:`, resizeLogStyle, error);
        },
        next(value) {
          console.debug(
            `%c[ResizeObservable] Next value received:`,
            resizeLogStyle,
            value,
          );
        },
      },
      { signal: abortController.signal },
    );
    return () => {
      abortController.abort();
    };
  }, []);

  const getBigObservable = React.useCallback<() => Observable<string[]>>(() => {
    if (typeof window === "undefined") return Observable.from<string[]>([]);
    const element = wrapperElementRef.current;
    const isElement = element instanceof HTMLElement;
    if (isElement === false) return Observable.from<string[]>([]);
    const bigObservable = new Observable<string[]>((subscriber) => {
      const sources = [
        window.when("searchparamschange"),
        getResizeObservable(element),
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
          React.startTransition(() => {
            setOldPoints(rects);
          });
        },
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, [getBigObservable]);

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

  const [ticksObservable] = React.useState(getSecondsObservable);

  return (
    <section
      className="relative aspect-video w-[70dvw] rounded-2xl p-4 ring-4 ring-fuchsia-600/20"
      ref={wrapperElementRef}
    >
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
                <Box
                  height={height}
                  index={index}
                  newPoint={newPoint}
                  width={width}
                ></Box>
                <MovingBox
                  height={height}
                  index={index}
                  newPoint={newPoint}
                  oldPoint={{ x, y }}
                  ticksObservable={ticksObservable}
                  width={width}
                ></MovingBox>
              </React.Fragment>
            );
          })
        : null}
    </section>
  );
}
export type Boxes = typeof Boxes;

function Box(props: {
  height: number;
  index: number;
  newPoint: Point;
  width: number;
}) {
  return (
    <React.ViewTransition>
      <div
        className="absolute inset-s-(--new-x) inset-bs-(--new-y) grid h-(--height) w-(--width) -translate-x-1/2 -translate-y-1/2 animate-pulse cursor-pointer place-items-center rounded-2xl text-background shadow-center-5 shadow-amber-500"
        style={{
          ["--height" as keyof React.CSSProperties]: `${props.height}px`,
          ["--new-x" as keyof React.CSSProperties]: `${props.newPoint.x}%`,
          ["--new-y" as keyof React.CSSProperties]: `${props.newPoint.y}%`,
          ["--width" as keyof React.CSSProperties]: `${props.width}px`,
        }}
      ></div>
    </React.ViewTransition>
  );
}
type Box = typeof Box;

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

function MovingBox(props: {
  height: number;
  index: number;
  newPoint: Point;
  oldPoint: Point;
  ticksObservable?: Observable<number>;
  width: number;
}) {
  const [isOld, setIsOld] = React.useState<boolean>(() => true);

  React.useEffect(() => {
    if (!props.ticksObservable) return;
    const controller = new AbortController();
    props.ticksObservable.switchMap(randomDelayObservable(0)).subscribe(
      {
        next() {
          React.startTransition(() => {
            React.addTransitionType("box-move");
            setIsOld((prev) => !prev);
          });
        },
      },
      { signal: controller.signal },
    );
    return () => {
      controller.abort("Unmounted");
    };
  }, [props.ticksObservable]);

  const distance = {
    dx: props.newPoint.x - props.oldPoint.x,
    dy: props.newPoint.y - props.oldPoint.y,
  };

  return (
    <React.ViewTransition
      default={boxStaggerClasses[props.index % boxStaggerClasses.length]}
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
