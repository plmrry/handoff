import BoxCluster from "@packages/box-cluster";
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";

export default function Boxes() {
  return (
    <BoxCluster
      appearances={{
        blog: {
          box: "h-16 w-32 rounded-full bg-current font-mono text-xl tracking-widest text-orange-300 uppercase",
        },
        branding: {
          box: "h-22 w-44 rounded-lg bg-current text-3xl leading-none font-bold tracking-tight text-cyan-200 shadow-[0_0_1.25rem_currentColor]",
        },
        contact: {
          box: "h-24 w-30 rounded-sm bg-current text-xl font-medium text-indigo-200 outline-2 outline-dashed outline-indigo-400",
          label: "underline underline-offset-4",
        },
      }}
      element={HandoffElement}
      link={HandoffLink}
      positions={[
        [28, 64, "branding"],
        [78, 46, "blog"],
        [55, 22, "contact"],
        [85, 79],
      ]}
      site="Handoff"
      sites={sites}
    />
  );
}
export type Boxes = typeof Boxes;
