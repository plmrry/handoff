import HandoffElement from "./handoff-element";

const flags = {
  handoff: (
    <span
      aria-label="Monochrome Hotel signal flag, white on the left and black on the right"
      className="grid aspect-3/2 w-full grid-cols-2 bg-black outline outline-white/35"
      role="img"
    >
      <span className="bg-white" />
    </span>
  ),
  uniform: (
    <span
      aria-label="Monochrome Uniform signal flag, quartered black and white"
      className="grid aspect-5/4 w-full grid-cols-2 grid-rows-2 bg-white outline outline-white/30"
      role="img"
    >
      <span className="bg-black" />
      <span className="col-start-2 row-start-2 bg-black" />
    </span>
  ),
  victor: (
    <span className="block border border-white/35 p-3 md:p-5">
      <span
        aria-label="Monochrome Victor signal flag, a black diagonal cross on a white field"
        className="relative block aspect-3/2 overflow-hidden bg-white"
        role="img"
      >
        <span className="absolute inset-0 bg-black [clip-path:polygon(0_0,10%_0,100%_90%,100%_100%,90%_100%,0_10%)]" />
        <span className="absolute inset-0 bg-black [clip-path:polygon(90%_0,100%_0,100%_10%,10%_100%,0_100%,0_90%)]" />
      </span>
    </span>
  ),
  whiskey: (
    <span className="relative grid aspect-4/3 place-items-center overflow-hidden border border-white/25 bg-[linear-gradient(to_right,#242424_1px,transparent_1px),linear-gradient(to_bottom,#242424_1px,transparent_1px)] bg-size-[2rem_2rem] bg-center">
      <span
        aria-label="Monochrome Whiskey signal flag, a white square around a smaller black square on a black field."
        className="relative isolate grid aspect-square w-[51%] -rotate-6 place-items-center border-s-[0.3rem] border-white/70 bg-black shadow-[8px_12px_0_rgb(0_0_0/0.5)] ring-1 ring-white/40"
        role="img"
      >
        <span className="grid size-2/3 place-items-center bg-white">
          <span className="size-1/2 bg-black" />
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(100deg,#0003,transparent_21%,#fff2_38%,#0002_56%,transparent_82%)]"
        />
      </span>
    </span>
  ),
};

export default function SignalFlag(props: {
  site: keyof typeof flags;
}) {
  return (
    <HandoffElement
      artwork={{ current: props.site, variants: flags }}
      axis="block"
      data-handoff-id="hero-flag"
      transfer={{ artwork: true, bounds: true }}
    />
  );
}
export type SignalFlag = typeof SignalFlag;
