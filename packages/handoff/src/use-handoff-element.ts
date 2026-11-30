"use client";

import React from "react";

export default function useHandoffElement(viewTransitionName: string) {
  return React.useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      const detail: {
        element: HTMLElement;
        unregister?: () => void;
        viewTransitionName: string;
      } = { element, viewTransitionName };
      document.dispatchEvent(
        new CustomEvent("handoff:register-element", { detail }),
      );
      return detail.unregister;
    },
    [viewTransitionName],
  );
}
export type useHandoffElement = typeof useHandoffElement;
