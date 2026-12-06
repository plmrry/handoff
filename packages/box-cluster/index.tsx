import type React from "react";

type SharedBox = "blog" | "branding" | "contact";

const siteLinkClassName =
  "inline-block rounded-full border border-white/35 px-4 py-2 text-sm font-medium text-white/85 group-hover:border-white group-hover:text-white group-aria-[current=page]:font-bold";

const sizes = [
  [56, 94],
  [94, 58],
  [74, 74],
  [66, 105],
  [106, 65],
] as const;

export default function BoxCluster(props: {
  appearances: Record<SharedBox, { box: string; label?: string }>;
  element: React.ComponentType<{
    axis: "block" | "inline";
    children?: React.ReactNode;
    className: string;
    "data-handoff-box"?: boolean;
    "data-handoff-id": string;
    style?: React.CSSProperties;
    transfer?: {
      backgroundColor?: boolean;
      borderRadius?: boolean;
      bounds?: boolean;
      boxShadow?: boolean;
    };
    transferAll?: boolean;
  }>;
  link: React.ComponentType<{
    children: React.ReactNode;
    className: string;
    href: string;
  }>;
  positions: readonly (readonly [x: number, y: number, label?: SharedBox])[];
  site: string;
  sites: readonly { href: string; name: string }[];
}) {
  return (
    <section
      aria-label={`${props.site} boxes`}
      className="@container mbs-10 scroll-mbs-8"
      data-box-board
      id="boxes"
    >
      <nav
        aria-label="Switch box cluster"
        className="mbe-3 flex flex-wrap justify-end gap-2"
      >
        {props.sites.map((site) => {
          const button = (
            <props.element
              axis="inline"
              className={siteLinkClassName}
              data-handoff-id={`box-cluster-switch-${site.name.toLowerCase()}`}
              transferAll
            >
              {site.name}
            </props.element>
          );

          return site.name === props.site ? (
            <a
              aria-current="page"
              className="group flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
              href="#boxes"
              key={site.name}
            >
              {button}
            </a>
          ) : (
            <props.link
              className="group flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
              href={`${site.href}#boxes`}
              key={site.name}
            >
              {button}
            </props.link>
          );
        })}
      </nav>
      <div className="relative grid auto-rows-30 grid-cols-[repeat(auto-fit,minmax(min(100%,7.25rem),1fr))] place-items-center gap-4 border-2 border-transparent p-4 @3xl:block @3xl:h-[clamp(30rem,48cqi,38rem)]">
        <props.element
          axis="block"
          className="pointer-events-none absolute -inset-0.5 place-self-stretch rounded-2xl border-2 border-[rgb(192_38_211/0.3)]"
          data-handoff-id="box-cluster-border"
          transfer={{ bounds: true }}
        />
        {props.positions.map(([x, y, label], index) => {
          const id = label ?? `${props.site.toLowerCase()}-box-${index + 1}`;
          const [width, height] = sizes[index % sizes.length];
          const appearance = label && props.appearances[label];
          const boxClassName =
            appearance?.box ??
            "rounded-2xl bg-purple-500/35 shadow-[0_0_1.25rem_0.125rem_rgb(168_85_247/0.2)]";

          return (
            <props.element
              axis="block"
              className={`grid max-w-full place-items-center @3xl:absolute @3xl:inset-s-(--box-x) @3xl:inset-bs-(--box-y) @3xl:-translate-1/2 ${boxClassName}`}
              data-handoff-box
              data-handoff-id={id}
              key={id}
              style={
                {
                  "--box-x": `${x}%`,
                  "--box-y": `${y}%`,
                  ...(label ? {} : { height, width }),
                } as React.CSSProperties
              }
              transfer={
                label
                  ? undefined
                  : {
                      backgroundColor: true,
                      borderRadius: true,
                      bounds: true,
                      boxShadow: true,
                    }
              }
              transferAll={Boolean(label)}
            >
              {label && (
                <span
                  className={`text-black ${appearance?.label ?? ""}`}
                  data-handoff-label
                >
                  {label}
                </span>
              )}
            </props.element>
          );
        })}
      </div>
      <span hidden id="boxes-ready" />
    </section>
  );
}
export type BoxCluster = typeof BoxCluster;
