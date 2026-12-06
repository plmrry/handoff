import BoxCluster from "@packages/box-cluster";
import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";

export default function Boxes() {
  return (
    <BoxCluster
      appearances={{
        blog: {
          box: "h-26 w-26 rounded-sm bg-current font-(family-name:--font-geist-mono) text-2xl font-extrabold text-rose-300 uppercase outline-4 outline-dashed outline-rose-600",
          label:
            "underline decoration-rose-700 decoration-dashed underline-offset-4",
        },
        branding: {
          box: "h-25 w-44 rounded-full bg-current font-(family-name:--font-geist-serif-regular) text-2xl leading-tight text-orange-300 capitalize italic shadow-[0_0_1.25rem_currentColor] @3xl:text-4xl",
        },
        contact: {
          box: "h-24 w-32 rounded-2xl bg-current font-(family-name:--font-geist-serif-regular) text-3xl text-emerald-200 italic",
        },
      }}
      element={HandoffElement}
      link={HandoffLink}
      positions={[
        [38, 19],
        [74, 56],
        [17, 47],
        [66, 24],
        [52, 77],
        [90, 17],
        [25, 80, "branding"],
        [42, 46, "blog"],
        [85, 81, "contact"],
        [11, 18],
        [60, 54],
        [90, 49],
      ]}
      site="Victor"
      sites={sites}
    />
  );
}
export type Boxes = typeof Boxes;
