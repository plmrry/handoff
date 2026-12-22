import type React from "react";
import Link from "next/link";

export default function Tour(props: {
  children: React.ReactNode;
  className: { copy: string; domain: string; payload: string };
  domain: string;
  element: React.ComponentType<{
    axis: "block" | "inline";
    children?: React.ReactNode;
    className?: string;
    "data-handoff-box"?: boolean;
    "data-handoff-id": string;
    transfer?: { bounds?: boolean };
    transferAll?: boolean;
  }>;
  heading: string;
  link: React.ComponentType<{
    children: React.ReactNode;
    className: string;
    "data-handoff-id": string;
    href: string;
    transferAll: boolean;
  }>;
  next: string;
  payload: React.ReactNode;
  slow?: boolean;
}) {
  return (
    <main className="mx-auto grid max-w-360 gap-x-12 gap-y-8 px-5 py-8 sm:px-8 lg:min-h-[calc(100dvh-13rem)] lg:grid-cols-12 lg:content-center lg:gap-y-10 lg:px-12 lg:py-10">
      <p className={`leading-none whitespace-nowrap ${props.className.domain}`}>
        <props.element axis="inline" data-handoff-id="tour-domain" transferAll>
          {props.domain}
        </props.element>
      </p>
      <div className={props.className.copy}>
        <h1 className="text-2xl/tight font-semibold tracking-tight text-balance sm:text-4xl/tight">
          <props.element
            axis="block"
            data-handoff-id="tour-heading"
            transferAll
          >
            {props.heading}
          </props.element>
        </h1>
        <p className="mbs-4 text-base/relaxed text-pretty text-white/75 sm:text-lg/relaxed">
          <props.element axis="block" data-handoff-id="tour-copy" transferAll>
            {props.children}
          </props.element>
        </p>
        <p className="mbs-5 text-lg font-semibold sm:text-2xl">
          <props.link
            className="inline-flex min-h-11 items-center whitespace-nowrap underline-offset-6 *:underline *:decoration-green-400 *:decoration-2 hover:*:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            data-handoff-id="tour-next"
            href={new URL(props.slow ? "/slow" : "/", props.next).href}
            transferAll
          >
            Go to {new URL(props.next).host}
          </props.link>
        </p>
        <p className="mbs-3 text-sm text-white/75">
          <props.element
            axis="inline"
            className="relative underline underline-offset-4"
            data-handoff-id="tour-speed"
            transferAll
          >
            <Link
              className="after:absolute after:-inset-3 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              href={props.slow ? "/" : "/slow"}
            >
              {props.slow ? "Back to full speed" : "Try it in slow motion"}
            </Link>
          </props.element>
        </p>
      </div>
      <div className={`relative ${props.className.payload}`}>
        <props.element
          axis="block"
          className="pointer-events-none absolute inset-0 border border-white/25"
          data-handoff-id="tour-frame"
          transfer={{ bounds: true }}
        />
        <props.element
          axis="block"
          data-handoff-box
          data-handoff-id={`tour-payload-${props.domain}`}
          transfer={{}}
        >
          {props.payload}
        </props.element>
      </div>
    </main>
  );
}
export type Tour = typeof Tour;
