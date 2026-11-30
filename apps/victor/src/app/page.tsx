import Header from "./header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-416 px-5 pbe-14 sm:px-10 lg:px-16">
        <section
          aria-labelledby="edition-title"
          className="grid gap-12 pbs-12 pbe-12 sm:pbs-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:py-24"
          id="edition"
        >
          <div>
            <p className="mbe-5 flex items-center gap-3 font-sans text-[11px] font-bold tracking-[0.2em] text-white uppercase before:h-px before:w-8 before:bg-current">
              The signal book
            </p>
            <h1
              className="text-[clamp(6.25rem,14vw,15rem)] leading-[0.88] font-medium tracking-[-0.08em]"
              id="edition-title"
            >
              Victor
            </h1>
            <p className="mbs-7 text-2xl leading-tight tracking-[-0.035em] text-white/80 italic sm:text-4xl">
              “I require assistance.”
            </p>
          </div>
          <figure className="w-full justify-self-end lg:max-w-152" id="signal">
            <div className="border border-white/35 p-3 md:p-5">
              <div
                aria-label="Monochrome Victor signal flag, a black diagonal cross on a white field"
                className="relative aspect-3/2 overflow-hidden bg-white"
                role="img"
              >
                <span className="absolute inset-0 bg-black [clip-path:polygon(0_0,10%_0,100%_90%,100%_100%,90%_100%,0_10%)]" />
                <span className="absolute inset-0 bg-black [clip-path:polygon(90%_0,100%_0,100%_10%,10%_100%,0_100%,0_90%)]" />
              </div>
            </div>
            <figcaption className="mbs-3 flex items-baseline justify-between gap-4 text-sm text-white/65">
              <span className="italic">International Code of Signals</span>
              <span className="font-sans text-[10px] tracking-[0.14em] uppercase">
                Flag V
              </span>
            </figcaption>
          </figure>
        </section>
      </main>
    </>
  );
}
export type Home = typeof Home;
