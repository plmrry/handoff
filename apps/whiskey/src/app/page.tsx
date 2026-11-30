import Header from "./header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-384 px-5 pbs-12 pbe-12 sm:px-8 lg:px-16 lg:pbs-20">
        <div className="grid items-center gap-9 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <h1 className="text-[clamp(3.75rem,10.5vw,9.5rem)] leading-[0.98] font-normal tracking-[-0.06em]">
              Whiskey
            </h1>
            <div
              aria-label="W in Morse code, dot dash dash"
              className="mbs-6 flex h-2.5 gap-2 text-white sm:mbs-9 sm:h-3"
              role="img"
            >
              <span className="w-2.5 rounded-full bg-current sm:w-3" />
              <span className="w-7.5 rounded-full bg-current sm:w-9" />
              <span className="w-7.5 rounded-full bg-current sm:w-9" />
            </div>
          </div>
          <figure className="scroll-mbs-4" id="signal-flag">
            <div className="relative grid aspect-4/3 place-items-center overflow-hidden border border-white/25 bg-[linear-gradient(to_right,#242424_1px,transparent_1px),linear-gradient(to_bottom,#242424_1px,transparent_1px)] bg-size-[2rem_2rem] bg-center">
              <div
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
              </div>
            </div>
            <figcaption className="mbs-3 text-xs text-white/65">
              International signal flag W
            </figcaption>
          </figure>
        </div>
      </main>
    </>
  );
}
export type Home = typeof Home;
