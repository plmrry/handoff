import HandoffElement from "@packages/handoff/handoff-element";
import { heroMessageVariants } from "@packages/hero-message";
import { signalFlags } from "@packages/signal-flag";
import Boxes from "./boxes";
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
            <h1
              className="relative h-lh text-[clamp(6.25rem,14vw,15rem)] leading-[0.88] font-medium tracking-[-0.08em]"
              id="edition-title"
            >
              <HandoffElement
                axis="inline"
                className="absolute inset-s-0 inset-bs-0 w-max transition-all"
                data-handoff-id="hero-title"
                transferAll
              >
                Victor
              </HandoffElement>
            </h1>
            <p className="mbs-7 text-2xl leading-tight tracking-[-0.035em] text-white/80 italic sm:text-4xl">
              <HandoffElement
                artwork={{ variants: heroMessageVariants }}
                axis="block"
                data-handoff-id="hero-message"
                transferAll
              >
                “I require assistance.”
              </HandoffElement>
            </p>
          </div>
          <figure className="w-full justify-self-end lg:max-w-152" id="signal">
            <HandoffElement
              artwork={{ current: "victor", variants: signalFlags }}
              axis="block"
              data-handoff-id="hero-flag"
              transfer={{ artwork: true, bounds: true }}
            />
            <figcaption className="mbs-3 flex items-baseline justify-between gap-4 text-sm text-white/65">
              <HandoffElement
                axis="inline"
                className="font-sans text-[10px] tracking-[0.14em] uppercase"
                data-handoff-id="hero-flag-caption"
                transferAll
              >
                Flag V
              </HandoffElement>
            </figcaption>
          </figure>
        </section>
        <Boxes />
      </main>
    </>
  );
}
export type Home = typeof Home;
