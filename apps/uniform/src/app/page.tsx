import HandoffElement from "@packages/handoff/handoff-element";
import { heroMessageVariants } from "@packages/hero-message";
import { signalFlags } from "@packages/signal-flag";
import Boxes from "./boxes";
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
            <h1
              className="relative ms-[-0.062em] h-lh text-[clamp(4.75rem,14.8vw,18rem)] leading-[0.86] font-extrabold tracking-[-0.055em]"
              id="uniform-title"
            >
              <HandoffElement
                axis="inline"
                className="absolute inset-s-0 inset-bs-0 w-max transition-all"
                data-handoff-id="hero-title"
                transferAll
              >
                Uniform
              </HandoffElement>
            </h1>
            <p className="mbs-7 max-w-2xl text-[clamp(1.2rem,2.1vw,2.45rem)] leading-tight font-medium tracking-[-0.045em] text-white/80 sm:mbs-10">
              <HandoffElement
                artwork={{ variants: heroMessageVariants }}
                axis="block"
                data-handoff-id="hero-message"
                transferAll
              >
                “You are running into danger.”
              </HandoffElement>
            </p>
          </div>
          <figure className="m-0 justify-self-end max-md:w-2/3 md:w-full md:max-w-lg">
            <HandoffElement
              artwork={{ current: "uniform", variants: signalFlags }}
              axis="block"
              data-handoff-id="hero-flag"
              transfer={{ artwork: true, bounds: true }}
            />
            <figcaption className="mbs-3 flex justify-between text-xs font-medium text-white/65">
              <HandoffElement
                axis="inline"
                data-handoff-id="hero-flag-caption"
                transferAll
              >
                Signal flag U
              </HandoffElement>
              <span
                aria-label="Morse code: dot dot dash"
                className="font-mono tracking-widest"
              >
                ··−
              </span>
            </figcaption>
          </figure>
        </section>
        <Boxes />
      </main>
    </>
  );
}
export type Home = typeof Home;
