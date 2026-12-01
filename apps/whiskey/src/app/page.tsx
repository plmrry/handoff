import HandoffElement from "@packages/handoff/handoff-element";
import HeroMessage from "@packages/handoff/hero-message";
import SignalFlag from "@packages/handoff/signal-flag";
import Boxes from "./boxes";
import Header from "./header";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-384 px-5 pbs-12 pbe-12 sm:px-8 lg:px-16 lg:pbs-20">
        <div className="grid items-center gap-9 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <h1 className="relative h-lh text-[clamp(3.75rem,10.5vw,9.5rem)] leading-[0.98] font-normal tracking-[-0.06em]">
              <HandoffElement
                axis="inline"
                className="absolute inset-s-0 inset-bs-0 w-max transition-all"
                data-handoff-id="hero-title"
                transferAll
              >
                Whiskey
              </HandoffElement>
            </h1>
            <div className="mbs-6 sm:mbs-9">
              <HeroMessage morse />
            </div>
          </div>
          <figure className="scroll-mbs-4" id="signal-flag">
            <SignalFlag site="whiskey" />
            <figcaption className="mbs-3 text-xs text-white/65">
              <HandoffElement
                axis="inline"
                data-handoff-id="hero-flag-caption"
                transferAll
              >
                International Signal Flag W
              </HandoffElement>
            </figcaption>
          </figure>
        </div>
        <Boxes />
      </main>
    </>
  );
}
export type Home = typeof Home;
