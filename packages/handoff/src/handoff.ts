function createHandoff() {
  const HANDOFF_HASH_PREFIX = "#__::handoff::&";

  function initializeHandoff() {
    const root = document.documentElement;

    function clearPending() {
      delete root.dataset.handoffPending;
      delete root.dataset.handoffFadePending;
    }

    window.addEventListener("pagereveal", () => {});
    window.addEventListener("pageshow", () => {});
    window.addEventListener("pageswap", () => {});
    window.addEventListener("pagehide", () => {});
    document.addEventListener("prerenderingchange", () => {});

    return {
      canAnimate: () => undefined,
      createRun: () => undefined,
      get elements() {
        return undefined;
      },
      finishRun: () => undefined,
      get leaving() {
        return undefined;
      },
      nameSnapshot: () => undefined,
      get pendingNavigation() {
        return undefined;
      },
      set pendingNavigation(_value: undefined | URL) {},
      setStyle: () => undefined,
    };
  }
  return initializeHandoff;
}

export const handoffScript = `(${createHandoff.toString()})()();`;
