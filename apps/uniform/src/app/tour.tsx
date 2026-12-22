import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";
import SiteTour from "@packages/tour";
import TourPayload from "./tour-payload";

export default function Tour(props: { slow?: boolean }) {
  return (
    <SiteTour
      className={{
        copy: "lg:col-span-6 lg:col-start-7 lg:row-start-2",
        domain:
          "font-(family-name:--font-geist-pixel) text-[clamp(1.25rem,6.6vw,6rem)] tracking-[-0.04em] lg:col-span-12 lg:justify-self-end",
        payload: "lg:col-span-5 lg:col-start-1 lg:row-start-2",
      }}
      domain={new URL(sites[1].href).host}
      element={HandoffElement}
      heading="First, the old page measures itself"
      link={HandoffLink}
      next={sites[2].href}
      payload={<TourPayload />}
      slow={props.slow}
    >
      When you click, the page you’re leaving records where each shared element
      sits, how big it is and how its text is set. Those are the green outlines
      on the map.
    </SiteTour>
  );
}
export type Tour = typeof Tour;
