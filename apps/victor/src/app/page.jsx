import Link from "next/link";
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
          <figure
            className="w-full justify-self-end lg:max-w-152"
            id="signal"
          >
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
        <nav
          aria-labelledby="directory-title"
          className="border-bs-4 border-double border-white/50 pbs-4"
          id="directory"
        >
          <h2
            className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase"
            id="directory-title"
          >
            Edition index
          </h2>
          <ul className="mbs-4 divide-y divide-white/25 border-y border-white/25 sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <li>
              <Link
                className="group/link flex items-center justify-between gap-4 py-4 text-3xl tracking-[-0.055em] underline-offset-4 hover:underline sm:pe-6"
                data-handoff-link=""
                href="https://uniform.localhost/"
              >
                Uniform{" "}
                <span
                  aria-hidden="true"
                  className="font-sans text-lg text-white/60 group-hover/link:text-current"
                >
                  ↗
                </span>
              </Link>
            </li>
            <li className="sm:px-6">
              <span
                aria-current="page"
                className="flex items-center justify-between gap-4 py-4 text-3xl tracking-[-0.055em] aria-[current=page]:italic"
              >
                Victor{" "}
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-white"
                />
              </span>
            </li>
            <li>
              <Link
                className="group/link flex items-center justify-between gap-4 py-4 text-3xl tracking-[-0.055em] underline-offset-4 hover:underline sm:ps-6"
                data-handoff-link=""
                href="https://whiskey.localhost/"
              >
                Whiskey{" "}
                <span
                  aria-hidden="true"
                  className="font-sans text-lg text-white/60 group-hover/link:text-current"
                >
                  ↗
                </span>
              </Link>
            </li>
          </ul>
        </nav>
      </main>
    </>
  );
}
