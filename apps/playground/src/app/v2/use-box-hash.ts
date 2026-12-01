import React from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export function useBoxHash() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
}
export type useBoxHash = typeof useBoxHash;
