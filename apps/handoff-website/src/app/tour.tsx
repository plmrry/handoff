import HandoffElement from "@packages/handoff/handoff-element";
import HandoffLink from "@packages/handoff/handoff-link";
import sites from "@packages/sites";
import SiteTour from "@packages/tour";
import TourPayload from "./tour-payload";

export default function Tour(props: { slow?: boolean }) {
  return (
    <SiteTour
      className={{
        copy: "lg:col-span-6",
        domain:
          "text-[clamp(1.75rem,8.2vw,7rem)] font-semibold tracking-[-0.06em] lg:col-span-12",
        payload: "lg:col-span-5 lg:col-start-8",
      }}
      domain={new URL(sites[0].href).host}
      element={HandoffElement}
      heading="Four domains, one continuous page"
      link={HandoffLink}
      next={sites[1].href}
      payload={<TourPayload />}
      slow={props.slow}
    >
      Browsers only animate between pages on the same origin. The four sites
      here share no origin, cookies or storage. Click through and the page
      travels with you anyway.
    </SiteTour>
  );
}
export type Tour = typeof Tour;
