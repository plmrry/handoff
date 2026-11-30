"use client";

import React from "react";

export default function useHandoffElement(viewTransitionName: string) {
  return React.useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      const runtime = window.handoff;
      return runtime.registerElement(element, viewTransitionName);
    },
    [viewTransitionName],
  );
}
export type useHandoffElement = typeof useHandoffElement;
