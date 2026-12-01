import type React from "react";
import HandoffElement from "./handoff-element";
import HandoffLink from "./handoff-link";
import "./box-cluster.css";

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
  positions: readonly (readonly [x: number, y: number, label?: SharedBox])[];
  site: string;
  sites: readonly { href: string; name: string }[];
}) {
  return (
    <section
      aria-label={`${props.site} boxes`}
      className="scroll-mbs-8"
      data-box-board
      id="boxes"
    >
      <nav
        aria-label="Switch box cluster"
        className="mbe-3 flex flex-wrap justify-end gap-2"
      >
        {props.sites.map((site) => {
          const button = (
            <HandoffElement
              axis="inline"
              className={siteLinkClassName}
              data-handoff-id={`box-cluster-switch-${site.name.toLowerCase()}`}
              transferAll
            >
              {site.name}
            </HandoffElement>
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
            <HandoffLink
              className="group flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
              href={`${site.href}#boxes`}
              key={site.name}
            >
              {button}
            </HandoffLink>
          );
        })}
      </nav>
      <div>
        <HandoffElement
          axis="block"
          className="box-cluster-border"
          data-handoff-id="box-cluster-border"
          transfer={{ bounds: true }}
        />
        {props.positions.map(([x, y, label], index) => {
          const id = label ?? `${props.site.toLowerCase()}-box-${index + 1}`;
          const [width, height] = sizes[index % sizes.length];
          const appearance = label && props.appearances[label];

          return (
            <HandoffElement
              axis="block"
              className={
                appearance?.box ??
                "rounded-2xl bg-purple-500/35 shadow-[0_0_1.25rem_0.125rem_rgb(168_85_247/0.2)]"
              }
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
                <span className={appearance?.label} data-handoff-label>
                  {label}
                </span>
              )}
            </HandoffElement>
          );
        })}
      </div>
      <span hidden id="boxes-ready" />
    </section>
  );
}
export type BoxCluster = typeof BoxCluster;
