export default function initializeHandoff() {
  const selector = "[data-transition-key]";
  const fragmentPrefix = "#handoff&";
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let exitAnimations: Animation[] | undefined;

  document.addEventListener("click", async (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !motion.matches
    )
      return;

    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-handoff-link]")
        : null;
    if (!link) return;
    if (exitAnimations) {
      event.preventDefault();
      return;
    }

    const rectangles = new URLSearchParams();
    for (const element of document.querySelectorAll<HTMLElement | SVGElement>(
      selector,
    )) {
      const key = element.dataset.transitionKey;
      const { height, left, top, width } = element.getBoundingClientRect();
      if (key && width && height) {
        rectangles.set(key, [left, top, width, height].join(","));
      }
    }
    if (!rectangles.size) return;

    const destination = new URL(link.href);
    destination.hash = fragmentPrefix + rectangles.toString();
    event.preventDefault();

    const fades = Array.from(
      document.querySelectorAll("[data-handoff-fade-out]"),
    )
      .filter((element) => element.getClientRects().length)
      .map((element) =>
        element.animate(
          [
            { opacity: Number(getComputedStyle(element).opacity) },
            { opacity: 0 },
          ],
          { duration: 240, easing: "ease-out", fill: "forwards" },
        ),
      );

    if (fades.length) {
      exitAnimations = fades;
      window.addEventListener(
        "pagehide",
        () => {
          exitAnimations = undefined;
          for (const fade of fades) fade.cancel();
        },
        { once: true },
      );
      await Promise.allSettled(fades.map((fade) => fade.finished));
      if (exitAnimations !== fades) return;
    }

    location.assign(destination.href);
  });

  const { hash } = location;
  const rectangles = new Map<
    string,
    { height: number; left: number; top: number; width: number }
  >();

  if (!hash.startsWith(fragmentPrefix)) return;

  const cleanUrl = new URL(location.href);
  cleanUrl.hash = "";
  history.replaceState(history.state, "", cleanUrl.href);

  if (
    !motion.matches ||
    (
      performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined
    )?.type !== "navigate"
  )
    return;

  const entries = new URLSearchParams(hash.slice(fragmentPrefix.length));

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
  if (!rectangles.size) return;

  const root = document.documentElement;
  root.dataset.handoffPending = "";
  root.dataset.handoffFadePending = "";

  function fadeInAfterPaint() {
    const elements = Array.from(
      document.querySelectorAll("[data-handoff-fade-in]"),
    ).filter((element) => element.getClientRects().length);

    if (!elements.length || !motion.matches) {
      delete root.dataset.handoffFadePending;
      return;
    }

    function fadeIn() {
      try {
        if (!motion.matches) return;

        for (const element of elements) {
          element.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 420,
            easing: "ease-in-out",
            fill: "backwards",
          });
        }
      } finally {
        delete root.dataset.handoffFadePending;
      }
    }

    if (
      !globalThis.PerformanceObserver?.supportedEntryTypes?.includes("paint")
    ) {
      requestAnimationFrame(() => requestAnimationFrame(fadeIn));
      return;
    }

    const observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length) queueFadeIn();
    });
    const fallback = setTimeout(queueFadeIn, 1000);
    observer.observe({ buffered: true, type: "paint" });

    function queueFadeIn() {
      observer.disconnect();
      clearTimeout(fallback);
      requestAnimationFrame(fadeIn);
    }
  }

  document.addEventListener(
    "DOMContentLoaded",
    () => {
      try {
        if (!motion.matches) return;

        const matches: {
          element: HTMLElement | SVGElement;
          source: { height: number; left: number; top: number; width: number };
          target: DOMRect;
        }[] = [];
        for (const element of document.querySelectorAll<
          HTMLElement | SVGElement
        >(selector)) {
          const source = rectangles.get(element.dataset.transitionKey ?? "");
          if (!source) continue;

          const target = element.getBoundingClientRect();
          if (target.width && target.height)
            matches.push({ element, source, target });
        }

        for (const { element, source, target } of matches) {
          const offset = `translate(${source.left - target.left}px, ${source.top - target.top}px) scale(${source.width / target.width}, ${source.height / target.height})`;
          element.animate(
            [
              {
                transform: offset,
                transformBox: "border-box",
                transformOrigin: "top left",
              },
              {
                transform: "none",
                transformBox: "border-box",
                transformOrigin: "top left",
              },
            ],
            { duration: 320, easing: "ease-in-out" },
          );
        }
      } finally {
        delete root.dataset.handoffPending;
        fadeInAfterPaint();
      }
    },
    { once: true },
  );
}
