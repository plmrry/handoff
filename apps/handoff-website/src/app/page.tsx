import HandoffElement from "@packages/handoff/handoff-element";
import { heroMessageVariants } from "@packages/hero-message";
import { signalFlags } from "@packages/signal-flag";
import Boxes from "./boxes";
import Header from "./header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-400 px-5 pbe-16 sm:px-12">
        <section
          aria-labelledby="handoff-title"
          className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.5fr_1fr] lg:py-24"
          id="overview"
        >
          <div>
            <h1
              className="relative h-lh text-[clamp(4rem,12vw,13rem)] leading-none font-semibold tracking-[-0.075em]"
              id="handoff-title"
            >
              <HandoffElement
                axis="inline"
                className="absolute inset-s-0 inset-bs-0 w-max transition-all"
                data-handoff-id="hero-title"
                transferAll
              >
                Handoff
              </HandoffElement>
            </h1>
            <p className="mbs-6 max-w-xl text-2xl leading-tight tracking-tight text-white/80 sm:text-3xl">
              <HandoffElement
                artwork={{ variants: heroMessageVariants }}
                axis="block"
                data-handoff-id="hero-message"
                transferAll
              >
                Shared-element transitions across domains.
              </HandoffElement>
            </p>
          </div>
          <figure className="w-full max-w-md justify-self-end" id="signal">
            <HandoffElement
              artwork={{ current: "handoff", variants: signalFlags }}
              axis="block"
              data-handoff-id="hero-flag"
              transfer={{ artwork: true, bounds: true }}
            />
            <figcaption className="mbs-3 font-mono text-xs text-white/65">
              <HandoffElement
                axis="inline"
                data-handoff-id="hero-flag-caption"
                transferAll
              >
                Signal flag H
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
