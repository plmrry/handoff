function initializeDebug() {
  const storageKey = "handoff-debug-logs";
  const logs: {
    eventType: string;
    host: string;
    readyState: DocumentReadyState;
    startTime: number;
  }[] = [];

  function log(event: string) {
    const mark = performance.mark(`[handoff debug] ${event}`);
    const time = Date.now();
    const entry = {
      eventType: event,
      host: location.host,
      readyState: document.readyState,
      startTime: mark.startTime,
      time,
    };
    logs.push(entry);
    localStorage.setItem(
      `${storageKey}-${time}-${event}`,
      JSON.stringify(entry),
    );
    console.table(logs);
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

  log("initialized");
}

export default function Debug() {
  return (
    <script id="handoff-debug">{`(${initializeDebug.toString()})();`}</script>
  );
}
export type Debug = typeof Debug;
