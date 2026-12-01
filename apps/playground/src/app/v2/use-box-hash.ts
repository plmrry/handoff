import { usePathname, useSearchParams } from "next/navigation";
import React from "react";

let pendingHandoff: URL | undefined;

export function prepareBoxHash(href: string) {
  pendingHandoff = new URL(href, window.location.href);
}
export type prepareBoxHash = typeof prepareBoxHash;

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export function useBoxHash() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const hash = React.useSyncExternalStore(
    subscribe,
    () => {
      const current = window.location;
      if (
        current.pathname === pathname &&
        new URLSearchParams(current.search).toString() === search
      ) {
        return current.hash;
      }
      if (
        pendingHandoff?.pathname === pathname &&
        pendingHandoff.searchParams.toString() === search
      ) {
        return pendingHandoff.hash;
      }
      return "";
    },
    () => "",
  );

  React.useLayoutEffect(() => {
    if (pendingHandoff?.href === window.location.href)
      pendingHandoff = undefined;
  }, [pathname, search, hash]);

  return hash;
}
export type useBoxHash = typeof useBoxHash;
