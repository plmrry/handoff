"use client";

import Link from "next/link";
import React from "react";
import { HANDOFF_HASH_PREFIX } from "./constants";
import HandoffElement from "./handoff-element";

export default function HandoffLink(props: {
  "aria-current"?: React.AriaAttributes["aria-current"];
  children: React.ReactNode;
  className?: string;
  handoff?: boolean;
  href: string;
  viewTransitionName: string;
}) {
  async function handleHandoff(
    event:
      | React.MouseEvent<HTMLAnchorElement>
      | React.TouchEvent<HTMLAnchorElement>,
  ) {
    if (
      !props.handoff ||
      event.defaultPrevented ||
      ("button" in event && event.button !== 0) ||
      ("touches" in event && event.touches.length !== 1) ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (document as { prerendering: boolean } & Document).prerendering
    )
      return;
    const link = event.currentTarget;
    if (link.download || (link.target && link.target !== "_self")) return;
    const runtime = window.handoff;
    if (runtime.pendingNavigation) {
      event.preventDefault();
      return;
    }

    const rectangles = new URLSearchParams();
    for (const [element, key] of runtime.elements) {
      if (!element.isConnected) continue;
      const { height, left, top, width } = element.getBoundingClientRect();
      if (key && width && height)
        rectangles.set(key, [left, top, width, height].join(","));
    }
    const fades = Array.from(
      document.querySelectorAll<HTMLElement | SVGElement>(
        "[data-handoff-fade-out] > *",
      ),
    ).filter(
      (element) => element.isConnected && element.getClientRects().length,
    );
    if (!rectangles.size && !fades.length) return;
    const destination = new URL(link.href);
    if (rectangles.size)
      destination.hash = HANDOFF_HASH_PREFIX + rectangles.toString();
    event.preventDefault();
    runtime.pendingNavigation = destination;
    const run = runtime.createRun("exit");
    try {
      if (runtime.canAnimate() && fades.length) {
        runtime.setStyle(
          run,
          document.documentElement,
          "view-transition-name",
          "none",
        );
        for (const element of fades) runtime.nameSnapshot(run, element, "fade");
        run.transition = document.startViewTransition(() => {
          if (run.cleaned) return;
          for (const element of fades)
            runtime.setStyle(run, element, "opacity", "0");
        });
        void run.transition.ready.catch(() => {});
        await run.transition.finished;
      }
    } catch {
      runtime.finishRun(run);
    } finally {
      if (!runtime.leaving && runtime.pendingNavigation === destination)
        location.assign(destination.href);
    }
  }

  return (
    <Link
      aria-current={props["aria-current"]}
      className={props.className}
      href={props.href}
      onClick={handleHandoff}
      onTouchStart={handleHandoff}
      prefetch={true}
    >
      <HandoffElement
        as="span"
        className="inline-flex items-[inherit] gap-[inherit]"
        viewTransitionName={props.viewTransitionName}
      >
        {props.children}
      </HandoffElement>
    </Link>
  );
}
export type HandoffLink = typeof HandoffLink;
