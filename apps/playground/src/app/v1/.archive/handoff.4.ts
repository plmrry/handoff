type HandoffRectangle = {
  height: number;
  left: number;
  top: number;
  width: number;
};

type HandoffRun = {
  cleaned: boolean;
  direction: "enter" | "exit";
  restore: (() => void)[];
  sheet: CSSStyleSheet;
  snapshots: number;
  styles: Map<HTMLElement | SVGElement, CSSStyleDeclaration>;
  transition?: ViewTransition;
};

const HANDOFF_HASH_PREFIX = "#__::handoff::&";

export default function initializeHandoff() {
  const selector = "[data-transition-key]";
  const fragmentPrefix = HANDOFF_HASH_PREFIX;
  const root = document.documentElement;
  let activeRun: HandoffRun | undefined;
  let pendingNavigation: undefined | URL;
  let arrivalConsumed = false;
  let revealRequested = false;
  let leaving = false;

  function clearPending() {
    delete root.dataset.handoffPending;
    delete root.dataset.handoffFadePending;
  }

  function finishRun(run = activeRun) {
    if (!run || run.cleaned) return;
    run.cleaned = true;
    run.transition?.skipTransition();
    for (const restore of run.restore.toReversed()) restore();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
      (sheet) => sheet !== run.sheet,
    );
    if (activeRun === run) {
      activeRun = undefined;
      delete root.dataset.handoffTransition;
      clearPending();
    }
  }

  function createRun(direction: HandoffRun["direction"]): HandoffRun {
    finishRun();
    const run: HandoffRun = {
      cleaned: false,
      direction,
      restore: [],
      sheet: new CSSStyleSheet(),
      snapshots: 0,
      styles: new Map(),
    };
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, run.sheet];
    activeRun = run;
    root.dataset.handoffTransition = direction;
    return run;
  }

  function elementSelector(element: Element): string {
    if (element === root) return ":root";
    const parent = element.parentElement;
    if (!parent) throw new Error("Handoff element is detached");
    const index = Array.from(parent.children).indexOf(element) + 1;
    return elementSelector(parent) + " > :nth-child(" + index + ")";
  }

  function setStyle(
    run: HandoffRun,
    element: HTMLElement | SVGElement,
    property: string,
    value: string,
  ) {
    let style = run.styles.get(element);
    if (!style) {
      const index = run.sheet.insertRule(
        elementSelector(element) + " {}",
        run.sheet.cssRules.length,
      );
      style = (run.sheet.cssRules[index] as CSSStyleRule).style;
      run.styles.set(element, style);
    }
    const declaration = style;
    const original = declaration.getPropertyValue(property);
    const priority = declaration.getPropertyPriority(property);
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      if (original) declaration.setProperty(property, original, priority);
      else declaration.removeProperty(property);
    };
    run.restore.push(restore);
    declaration.setProperty(property, value, "important");
    return restore;
  }

  function nameSnapshot(
    run: HandoffRun,
    element: HTMLElement | SVGElement,
    category: "fade" | "shared",
  ) {
    setStyle(
      run,
      element,
      "view-transition-name",
      "handoff-" + run.snapshots++,
    );
    setStyle(run, element, "view-transition-class", "handoff-" + category);
  }

  function isPrerendering() {
    return (document as { prerendering: boolean } & Document).prerendering;
  }

  function canAnimate() {
    return (
      !isPrerendering() && document.visibilityState === "visible" && !leaving
    );
  }

  function readRectangles() {
    const rectangles = new Map<string, HandoffRectangle>();
    if (!location.hash.startsWith(fragmentPrefix)) return rectangles;
    const entries = new URLSearchParams(
      location.hash.slice(fragmentPrefix.length),
    );
    for (const [key, value] of entries) {
      const values = value.split(",");
      const [left, top, width, height] = values.map(Number);
      if (
        key &&
        values.length === 4 &&
        values.every(
          (value) => value.trim() !== "" && Number.isFinite(Number(value)),
        ) &&
        width > 0 &&
        height > 0
      ) {
        rectangles.set(key, { height, left, top, width });
      }
    }
    return rectangles;
  }

  async function reveal() {
    revealRequested = true;
    if (
      arrivalConsumed ||
      leaving ||
      isPrerendering() ||
      document.visibilityState !== "visible" ||
      document.readyState === "loading"
    )
      return;
    arrivalConsumed = true;
    const rectangles = readRectangles();
    if (location.hash.startsWith(fragmentPrefix)) {
      const cleanUrl = new URL(location.href);
      cleanUrl.hash = "";
      history.replaceState(history.state, "", cleanUrl.href);
    }
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (!canAnimate() || navigation?.type !== "navigate" || !rectangles.size) {
      clearPending();
      return;
    }

    const run = createRun("enter");
    try {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });
      if (run.cleaned || !canAnimate()) return;
      const update: (() => void)[] = [];
      clearPending();
      setStyle(run, root, "view-transition-name", "none");

      for (const element of document.querySelectorAll<HTMLElement | SVGElement>(
        selector,
      )) {
        const source = rectangles.get(element.dataset.transitionKey ?? "");
        if (!source) continue;
        const target = element.getBoundingClientRect();
        if (!target.width || !target.height) continue;
        const offset = `translate(${source.left - target.left}px, ${source.top - target.top}px) scale(${source.width / target.width}, ${source.height / target.height})`;
        nameSnapshot(run, element, "shared");
        update.push(setStyle(run, element, "transform", offset));
        update.push(setStyle(run, element, "transform-origin", "top left"));
        update.push(setStyle(run, element, "transform-box", "border-box"));
      }

      for (const element of document.querySelectorAll<HTMLElement | SVGElement>(
        "[data-handoff-fade-in]",
      )) {
        if (!element.getClientRects().length) continue;
        nameSnapshot(run, element, "fade");
        update.push(setStyle(run, element, "opacity", "0"));
      }

      if (run.snapshots) {
        run.transition = document.startViewTransition(() => {
          if (run.cleaned) return;
          for (const restore of update) restore();
        });
        void run.transition.ready.catch(() => {});
        await run.transition.finished;
      }
    } catch {
      clearPending();
    } finally {
      finishRun(run);
    }
  }

  document.addEventListener("click", async (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      isPrerendering()
    )
      return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-handoff-link]")
        : null;
    if (!link || link.download || (link.target && link.target !== "_self"))
      return;
    if (pendingNavigation) {
      event.preventDefault();
      return;
    }

    const rectangles = new URLSearchParams();
    for (const element of document.querySelectorAll<HTMLElement | SVGElement>(
      selector,
    )) {
      const key = element.dataset.transitionKey;
      const { height, left, top, width } = element.getBoundingClientRect();
      if (key && width && height)
        rectangles.set(key, [left, top, width, height].join(","));
    }
    if (!rectangles.size) return;
    const destination = new URL(link.href);
    destination.hash = fragmentPrefix + rectangles.toString();
    event.preventDefault();
    pendingNavigation = destination;
    const run = createRun("exit");
    const fades = Array.from(
      document.querySelectorAll<HTMLElement | SVGElement>(
        "[data-handoff-fade-out]",
      ),
    ).filter((element) => element.getClientRects().length);
    try {
      if (canAnimate() && fades.length) {
        setStyle(run, root, "view-transition-name", "none");
        for (const element of fades) nameSnapshot(run, element, "fade");
        run.transition = document.startViewTransition(() => {
          if (run.cleaned) return;
          for (const element of fades) setStyle(run, element, "opacity", "0");
        });
        void run.transition.ready.catch(() => {});
        await run.transition.finished;
      }
    } catch {
      finishRun(run);
    } finally {
      if (!leaving && pendingNavigation === destination)
        location.assign(destination.href);
    }
  });

  window.addEventListener("pagereveal", () => {
    void reveal();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      leaving = false;
      pendingNavigation = undefined;
      arrivalConsumed = true;
      finishRun();
      clearPending();
    } else {
      void reveal();
    }
  });
  window.addEventListener("pageswap", () => {
    leaving = true;
    pendingNavigation = undefined;
    activeRun?.transition?.skipTransition();
    if (activeRun?.direction === "enter") finishRun();
    clearPending();
  });
  window.addEventListener("pagehide", () => {
    leaving = true;
    pendingNavigation = undefined;
    finishRun();
    clearPending();
  });
  document.addEventListener("prerenderingchange", () => {
    void reveal();
  });
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      if (revealRequested) void reveal();
    },
    { once: true },
  );
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void reveal();
    else finishRun();
  });
  if (readRectangles().size) {
    root.dataset.handoffPending = "";
    root.dataset.handoffFadePending = "";
  }
}
export type initializeHandoff = typeof initializeHandoff;
