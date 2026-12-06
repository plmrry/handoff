import BoxCluster from "@packages/box-cluster";
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";

export default function Boxes() {
  return (
    <BoxCluster
      appearances={{
        blog: {
          box: "h-16 w-44 rounded-full bg-current font-sans text-2xl font-medium tracking-widest text-amber-200 uppercase outline-6 outline-double outline-amber-600",
          label:
            "underline decoration-amber-700 decoration-double underline-offset-4",
        },
        branding: {
          box: "h-22 w-46 rounded-2xl bg-current font-(family-name:--font-geist-mono) text-xl leading-none font-extrabold tracking-tight text-lime-300 uppercase italic shadow-[0_0_1.25rem_currentColor] @3xl:text-3xl",
        },
        contact: {
          box: "h-26 w-34 rounded-sm bg-current font-(family-name:--font-geist-pixel-grid) text-2xl tracking-tight text-pink-300 lowercase outline-2 outline-dotted outline-pink-400",
        },
      }}
      element={HandoffElement}
      link={HandoffLink}
      positions={[
        [88, 85],
        [52, 61],
        [11, 16],
        [69, 83],
        [89, 36],
        [38, 14, "branding"],
        [15, 65, "blog"],
        [68, 37, "contact"],
        [12, 39],
        [60, 13],
        [32, 40],
        [50, 35],
        [80, 14],
        [35, 64],
        [69, 61],
        [86, 61],
        [14, 86],
        [33, 85],
        [50, 87],
        [93, 14],
      ]}
      site="Whiskey"
      sites={sites}
    />
  );
}
export type Boxes = typeof Boxes;
