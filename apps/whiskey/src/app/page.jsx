import Logo from "logo";
import Link from "next/link";

const stations = [
  { handoff: true, href: "https://uniform.localhost/", name: "Uniform" },
  { handoff: true, href: "https://victor.localhost/", name: "Victor" },
  { current: "page", href: "https://whiskey.localhost/", name: "Whiskey" },
];

export default function Home() {
  return (
    <>
      <header className="sticky inset-bs-0 z-20 flex min-h-16 items-stretch gap-3 border-be border-white/25 bg-black ps-6 sm:ps-10 lg:ps-16">
        <div className="w-40" />
        <Link
          className="me-auto flex items-center gap-2 self-center text-xs font-semibold tracking-tight uppercase underline-offset-4 hover:underline sm:gap-3 sm:text-base"
          href="/"
        >
          <span className="grid size-8 shrink-0 place-items-center sm:size-9">
            <Logo />
          </span>
          <span data-transition-key="site-name">Whiskey</span>
        </Link>
        <nav
          aria-label="Radio menu"
          className="flex items-center gap-3 pe-4 text-[11px] sm:gap-7 sm:pe-8 sm:text-sm"
        >
          <Link
            className="py-3 underline-offset-4 hover:underline"
            href="#signal-flag"
          >
            Signal flag
          </Link>
          <div className="group">
            <button
              className="flex cursor-pointer items-center gap-2 border border-white/60 px-2 py-2 text-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3"
              popoverTarget="station-tuner"
              type="button"
            >
              Tuner
              <span
                aria-hidden="true"
                className="size-1.5 -translate-y-px rotate-45 border-e border-be group-has-[:popover-open]:translate-y-px group-has-[:popover-open]:rotate-225"
              />
            </button>
            <ul
              aria-label="Tune to a station"
              className="fixed inset-bs-16 inset-e-4 inset-be-auto inset-s-auto m-0 w-44 border border-white/60 bg-black p-1 text-sm text-white sm:inset-e-8"
              id="station-tuner"
              popover="auto"
            >
              {stations.map((station) => (
                <li key={station.name}>
                  <Link
                    aria-current={station.current}
                    className="flex items-center justify-between px-3 py-2.5 hover:bg-white/10 focus-visible:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:after:size-1.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-current"
                    data-handoff-link={station.handoff ? "" : undefined}
                    href={station.href}
                  >
                    {station.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>
      <nav
        aria-label="Sites"
        className="flex min-h-16 items-center gap-2 border-be border-white/25 px-6 text-xs *:px-3 *:py-2 sm:gap-4 sm:px-10 lg:px-16 [&>a:hover]:underline [&>a[aria-current=true]]:font-bold"
      >
        {stations.map((station) => (
          <Link
            aria-current={station.current ? "true" : undefined}
            data-handoff-link={station.handoff ? "" : undefined}
            href={station.href}
            key={station.name}
          >
            {station.name}
          </Link>
        ))}
      </nav>
      <main className="mx-auto max-w-384 px-5 pbs-12 pbe-12 sm:px-8 lg:px-16 lg:pbs-20">
        <div className="grid items-center gap-9 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <h1 className="text-[clamp(3.75rem,10.5vw,9.5rem)] leading-[0.98] font-semibold tracking-[-0.09em]">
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
        <nav
          aria-labelledby="station-index"
          className="mbs-10 scroll-mbs-4 border-bs border-white sm:mbs-16 lg:mbs-20"
          id="stations"
        >
          <h2
            className="my-4 text-xs font-semibold tracking-widest text-white uppercase"
            id="station-index"
          >
            Station index
          </h2>
          <ul className="border-y border-white/25 sm:flex sm:divide-x sm:divide-white/25">
            {stations.map((station) => (
              <li
                className="flex-1 border-white/25 max-sm:not-last:border-be"
                key={station.name}
              >
                <Link
                  aria-current={station.current}
                  className="group flex items-center justify-between gap-4 py-4 pe-3 text-xl tracking-tight text-white/75 underline-offset-4 hover:text-white hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-white sm:px-6 sm:py-6 lg:text-2xl"
                  data-handoff-link={station.handoff ? "" : undefined}
                  href={station.href}
                >
                  {station.name}
                  <span
                    aria-hidden="true"
                    className="text-base group-aria-[current=page]:hidden"
                  >
                    ↗
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden size-2 rounded-full bg-current group-aria-[current=page]:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </>
  );
}
