import React from "react";
import type {} from "./debug-elements.d.ts";

function initializeDebug() {
  const storageKey = "handoff-debug-logs";
  const milliseconds = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
    style: "unit",
    unit: "millisecond",
    unitDisplay: "short",
  });

  const active = false;

  function log(event: string) {
    if (!active) return;
    const now = performance.timeOrigin + performance.now();
    const entry = {
      eventType: event,
      host: location.host,
      readyState: document.readyState,
      time: now,
    };
    localStorage.setItem(
      `${storageKey}-${now}-${event}`,
      JSON.stringify(entry),
    );
    const logs = Object.keys(localStorage)
      .filter((key) => key.startsWith(`${storageKey}-`))
      .map((key) => JSON.parse(localStorage.getItem(key) ?? "{}"))
      .filter((log) => log.time >= now - 60_000 && log.time <= now)
      .toSorted((first, second) => first.time - second.time);
    console.table(
      logs.map((log) => ({
        eventType: log.eventType,
        host: log.host,
        readyState: log.readyState,
        time: `${milliseconds.format(now - log.time)} ago`,
      })),
      ["time", "host", "eventType", "readyState"],
    );
  }

  for (const type of [
    "load",
    "pagereveal",
    "pageshow",
    "pageswap",
    "pagehide",
  ]) {
    window.addEventListener(type, (event) => log(event.type));
  }

  for (const type of [
    "readystatechange",
    "DOMContentLoaded",
    "visibilitychange",
    "prerenderingchange",
    "freeze",
    "resume",
  ]) {
    document.addEventListener(type, (event) => log(event.type));
  }

  if (!customElements.get("handoff-debug-probe")) {
    customElements.define(
      "handoff-debug-probe",
      class extends HTMLElement {
        connectedCallback() {
          log("handoff-debug-probe connected");
        }
      },
    );
  }

  log("paul_initialized");
}

export default function Debug() {
  return (
    <>
      <script id="handoff-debug">{`(${initializeDebug.toString()})();`}</script>
      <handoff-debug-probe hidden />
    </>
  );
}
export type Debug = typeof Debug;
