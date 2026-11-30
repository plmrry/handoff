"use client";

import React from "react";
import type initializeHandoff from "./handoff";

export default function useHandoffElement(transitionKey: string) {
  return React.useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      const runtime = (
        window as { handoff?: ReturnType<typeof initializeHandoff> } & Window
      ).handoff;
      return runtime?.registerElement(element, transitionKey);
    },
    [transitionKey],
  );
}
export type useHandoffElement = typeof useHandoffElement;
