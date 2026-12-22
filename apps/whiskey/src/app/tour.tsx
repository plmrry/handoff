import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";
import SiteTour from "@packages/tour";
import TourPayload from "./tour-payload";

export default function Tour(props: { slow?: boolean }) {
  return (
    <SiteTour
      className={{
        copy: "lg:col-span-5 lg:col-start-2 lg:row-start-2",
        domain:
          "text-center font-(family-name:--font-geist-serif-regular) text-[clamp(1.75rem,9vw,8rem)] tracking-[-0.04em] italic lg:col-span-12",
        payload: "lg:col-span-5 lg:col-start-7 lg:row-start-2",
      }}
      domain={new URL(sites[3].href).host}
      element={HandoffElement}
      heading="The new page starts where the old one stopped"
      link={HandoffLink}
      next={sites[0].href}
      payload={<TourPayload />}
      slow={props.slow}
    >
      It draws each element at its old position, in its old type, then lets the
      browser animate it into place. That’s the whole trick.
    </SiteTour>
  );
}
export type Tour = typeof Tour;
