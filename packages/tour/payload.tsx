"use client";

import React from "react";

type Measurement = {
  bounds?: { height: number; width: number; x: number; y: number };
};

type Payload = {
  elements: { bounds: NonNullable<Measurement["bounds"]>; id: string }[];
  note?: string;
  size?: number;
  source?: string;
  viewport: { height: number; width: number; x: number; y: number };
};

const kilobytes = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  style: "unit",
  unit: "kilobyte",
});

function getSource() {
  try {
    const { host } = new URL(document.referrer);
    if (host !== location.host) return host;
  } catch {}
  return "the previous site";
}

function getNote() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    return "Your device asks for reduced motion, so this page arrived without the animation.";
  if (
    typeof document.startViewTransition !== "function" &&
    !("startViewTransition" in Element.prototype)
  )
    return "This browser doesn’t support view transitions, so this page arrived without the animation.";
}

function measurePage() {
  const measurements: [string, Measurement][] = [];
  for (const element of document.querySelectorAll<
    HTMLElement & { measure?: () => Measurement | undefined }
  >("[data-handoff-element]")) {
    const measurement = element.measure?.();
    if (measurement && element.dataset.handoffId)
      measurements.push([element.dataset.handoffId, measurement]);
  }
  return measurements;
}

function getPayload(
  read: (fragment: string) => Map<string, Measurement>,
): Payload {
  const received = read(location.hash);
  const arrived = received.size > 0;
  return {
    elements: Array.from(
      arrived ? received : measurePage(),
      ([id, { bounds }]) => ({ bounds, id }),
    ).filter((element): element is Payload["elements"][number] =>
      Boolean(element.bounds),
    ),
    note: getNote(),
    size: arrived ? location.hash.length : undefined,
    source: arrived ? getSource() : undefined,
    viewport: {
      height: innerHeight,
      width: innerWidth,
      x: arrived ? 0 : scrollX,
      y: arrived ? 0 : scrollY,
    },
  };
}

export default function TourPayload(props: {
  read: (fragment: string) => Map<string, Measurement>;
}) {
  const { read } = props;
  const [payload, setPayload] = React.useState<Payload>();

  React.useEffect(() => {
    let active = true;
    const update = () => {
      if (active) setPayload(getPayload(read));
    };
    void document.fonts.ready.then(update);
    window.addEventListener("resize", update);
    window.addEventListener("hashchange", update);
    return () => {
      active = false;
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", update);
    };
  }, [read]);

  return (
    <section
      aria-labelledby="tour-payload"
      className="flex min-h-96 flex-col gap-4 p-4 font-mono text-sm sm:p-5 lg:min-h-84 lg:gap-3"
    >
      <h2 className="min-h-[2lh] text-balance lg:min-h-lh" id="tour-payload">
        {payload &&
          (payload.source
            ? `What ${payload.source} sent here`
            : "What this page will send when you go")}
      </h2>
      <svg
        aria-hidden="true"
        className="h-56 w-full lg:h-48"
        fill="none"
        viewBox={
          payload
            ? `0 0 ${payload.viewport.width} ${payload.viewport.height}`
            : undefined
        }
      >
        {payload && (
          <svg height={payload.viewport.height} width={payload.viewport.width}>
            <rect
              className="stroke-white/40"
              height="100%"
              vectorEffect="non-scaling-stroke"
              width="100%"
            />
            {payload.elements.map(({ bounds, id }) => (
              <rect
                className="fill-green-400/15 stroke-green-400"
                height={bounds.height}
                key={id}
                vectorEffect="non-scaling-stroke"
                width={bounds.width}
                x={bounds.x - payload.viewport.x}
                y={bounds.y - payload.viewport.y}
              />
            ))}
          </svg>
        )}
      </svg>
      <p className="min-h-[2lh] text-green-400 lg:min-h-lh">
        {payload &&
          (payload.size
            ? `${payload.elements.length} elements, ${kilobytes.format(payload.size / 1000)}, all in this page’s URL`
            : `${payload.elements.length} elements, measured where they sit now`)}
      </p>
      {payload?.note && (
        <p className="font-sans text-white/75">{payload.note}</p>
      )}
      {payload && payload.elements.length > 0 && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white">
            Show the measurements
          </summary>
          <div
            className="max-h-64 overflow-y-auto focus-visible:outline-2 focus-visible:outline-white"
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to scroll this region.
            tabIndex={0}
          >
            <table className="w-full text-xs">
              <thead className="text-start text-white/60">
                <tr>
                  <th className="py-1 text-start font-normal">Element</th>
                  <th className="py-1 text-end font-normal">Left, top</th>
                  <th className="py-1 text-end font-normal">Size</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {payload.elements.map(({ bounds, id }) => (
                  <tr key={id}>
                    <td className="py-1 break-all">{id}</td>
                    <td className="py-1 text-end whitespace-nowrap">
                      {Math.round(bounds.x)}, {Math.round(bounds.y)}
                    </td>
                    <td className="py-1 text-end whitespace-nowrap">
                      {Math.round(bounds.width)} × {Math.round(bounds.height)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}
export type TourPayload = typeof TourPayload;
