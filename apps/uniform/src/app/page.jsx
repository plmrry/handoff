import Link from "next/link";
import Header from "./header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-480 px-6 pbe-16 lg:px-12">
        <section
          aria-labelledby="uniform-title"
          className="grid gap-x-12 gap-y-10 py-12 sm:py-16 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] md:items-center lg:py-[clamp(5rem,8vw,10rem)]"
        >
          <div>
            <p className="mbe-5 text-xs font-semibold tracking-[0.12em] text-white/65 uppercase sm:mbe-7">
              International Code of Signals
            </p>
            <h1
              className="-ms-[0.062em] text-[clamp(4.75rem,14.8vw,18rem)] leading-[0.86] font-extrabold tracking-[-0.055em]"
              id="uniform-title"
            >
              Uniform
            </h1>
            <p className="mbs-7 max-w-2xl text-[clamp(1.2rem,2.1vw,2.45rem)] leading-tight font-medium tracking-[-0.045em] text-white/80 sm:mbs-10">
              “You are running into danger.”
            </p>
          </div>
          <figure className="m-0 justify-self-end max-md:w-2/3 md:w-full md:max-w-lg">
            <div
              aria-label="Monochrome Uniform signal flag, quartered black and white"
              className="grid aspect-5/4 w-full grid-cols-2 grid-rows-2 bg-white outline outline-white/30"
              role="img"
            >
              <span className="bg-black" />
              <span className="col-start-2 row-start-2 bg-black" />
            </div>
            <figcaption className="mbs-3 flex justify-between text-xs font-medium text-white/65">
              <span>Signal flag U</span>
              <span
                aria-label="Morse code: dot dot dash"
                className="font-mono tracking-widest"
              >
                ··−
              </span>
            </figcaption>
          </figure>
        </section>
        <nav
          aria-labelledby="index-title"
          className="grid border-bs border-white pbs-4 md:grid-cols-[1fr_3fr] md:gap-8"
          id="signal-index"
        >
          <h2 className="mbe-5 text-sm font-semibold" id="index-title">
            Signal index
          </h2>
          <ul className="grid [&_a]:flex [&_a]:min-h-16 [&_a]:items-center [&_a]:justify-between [&_a]:py-2 [&_a]:text-[clamp(1.75rem,3.2vw,3.75rem)] [&_a]:leading-tight [&_a]:font-semibold [&_a]:tracking-[-0.06em] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:hover]:underline [&_a:hover]:underline-offset-4 [&_li]:border-be [&_li]:border-white/25">
            <li>
              <Link aria-current="page" className="text-white" href="/">
                Uniform{" "}
                <span className="text-xs font-semibold tracking-normal text-white/65">
                  Current signal
                </span>
              </Link>
            </li>
            <li>
              <Link
                data-handoff-link=""
                href="https://victor.localhost/"
                id="handoff"
              >
                Victor <span aria-hidden="true">↗</span>
              </Link>
            </li>
            <li>
              <Link data-handoff-link="" href="https://whiskey.localhost/">
                Whiskey <span aria-hidden="true">↗</span>
              </Link>
            </li>
          </ul>
        </nav>
      </main>
    </>
  );
}
