import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";
import SiteTour from "@packages/tour";
import TourPayload from "./tour-payload";

export default function Tour(props: { slow?: boolean }) {
  return (
    <SiteTour
      className={{
        copy: "lg:col-span-6 lg:row-start-1",
        domain:
          "font-(family-name:--font-geist-mono) text-[clamp(1.25rem,6.4vw,5.75rem)] font-black tracking-[-0.06em] lg:col-span-12 lg:row-start-2",
        payload: "lg:col-span-5 lg:col-start-8 lg:row-start-1",
      }}
      domain={new URL(sites[2].href).host}
      element={HandoffElement}
      heading="Then the link carries the measurements"
      link={HandoffLink}
      next={sites[3].href}
      payload={<TourPayload />}
      slow={props.slow}
    >
      They ride after the # in the address, the part browsers never send to a
      server. The next site needs no shared storage, so this works on your first
      visit.
    </SiteTour>
  );
}
export type Tour = typeof Tour;
