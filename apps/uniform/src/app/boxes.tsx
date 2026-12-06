import BoxCluster from "@packages/box-cluster";
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";

export default function Boxes() {
  return (
    <BoxCluster
      appearances={{
        blog: {
          box: "h-18 w-36 rounded-2xl bg-current font-(family-name:--font-geist-serif-regular) text-3xl leading-tight text-violet-300 italic outline-4 outline-violet-600",
          label: "underline decoration-violet-700 underline-offset-4",
        },
        branding: {
          box: "h-24 w-40 rounded-sm bg-current font-(family-name:--font-geist-pixel-grid) text-xl leading-none tracking-wider text-yellow-300 uppercase shadow-[0_0_1.25rem_currentColor] @3xl:text-3xl",
        },
        contact: {
          box: "h-14 w-42 rounded-full bg-current font-(family-name:--font-geist-mono) text-sm font-bold tracking-widest text-cyan-300 uppercase @3xl:text-base",
        },
      }}
      element={HandoffElement}
      link={HandoffLink}
      positions={[
        [17, 27],
        [69, 76, "branding"],
        [40, 49, "blog"],
        [82, 31, "contact"],
        [22, 78],
      ]}
      site="Uniform"
      sites={sites}
    />
  );
}
export type Boxes = typeof Boxes;
