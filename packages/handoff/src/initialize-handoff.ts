type HandoffBounds = Pick<DOMRectReadOnly, "bottom" | "left" | "right" | "top">;

export default function initializeHandoff() {
  const HANDOFF_HASH_PREFIX = "#__::handoff::";
  const transferableStyles = [
    "fontFamily",
    "fontSize",
    "fontStyle",
    "fontWeight",
    "letterSpacing",
    "lineHeight",
    "textTransform",
  ] as const;
  type HandoffStyles = Partial<
    Pick<CSSStyleDeclaration, (typeof transferableStyles)[number]>
  >;
  type HandoffMeasurement = {
    bounds?: HandoffBounds;
    menu?: boolean;
    text?: string;
  } & HandoffStyles;

  type HandoffElementStyles = {
    display?: string;
  } & Omit<HandoffMeasurement, "menu" | "text">;

  const incomingMeasurements = new Map<string, HandoffMeasurement>();
  const hash = location.hash;
  if (hash.startsWith(HANDOFF_HASH_PREFIX)) {
    for (const entry of hash.slice(HANDOFF_HASH_PREFIX.length).split("|")) {
      const separator = entry.indexOf("=");
      if (separator <= 0) continue;

      try {
        const id = decodeURIComponent(entry.slice(0, separator));
        const value = decodeURIComponent(entry.slice(separator + 1)).trim();
        const measurement: HandoffMeasurement = {};
        let bounds: HandoffBounds | undefined;
        if (value.startsWith("{")) {
          const payload: {
            [property: string]: unknown;
            bounds?: HandoffBounds;
          } = JSON.parse(value);
          bounds = payload.bounds;
          if (typeof payload.text === "string") measurement.text = payload.text;
          if (payload.menu === true) measurement.menu = true;
          for (const property of transferableStyles) {
            const style = payload[property];
            if (typeof style === "string" && style.trim()) {
              measurement[property] = style;
            }
          }
        } else {
          const coordinates = value.split(",");
          if (
            coordinates.length !== 4 ||
            coordinates.some((coordinate) => !coordinate.trim())
          ) {
            continue;
          }
          const [top, left, bottom, right] = coordinates.map(Number);
          bounds = { bottom, left, right, top };
        }

        if (bounds) {
          const { bottom, left, right, top } = bounds;
          const width = right - left;
          const height = bottom - top;
          if (
            [top, left, bottom, right, width, height].every(Number.isFinite) &&
            width > 0 &&
            height > 0
          ) {
            measurement.bounds = { bottom, left, right, top };
          }
        }

        if (Object.keys(measurement).length) {
          incomingMeasurements.set(id, measurement);
        }
      } catch {
        continue;
      }
    }

    const url = new URL(location.href);
    url.hash = "";
    history.replaceState(history.state, "", url);
  }

  const elements = new Set<HTMLElement>();
  const unmatchedFades = new Map<string, Animation>();

  function getTransitionDuration() {
    return Number(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--view-transition-duration-ms",
      ),
    );
  }

  function applyBounds(element: HTMLElement, bounds: HandoffBounds) {
    const { bottom, left, right, top } = bounds;
    Object.assign(element.style, {
      boxSizing: "border-box",
      height: `${bottom - top}px`,
      left: `${left}px`,
      position: "fixed",
      top: `${top}px`,
      width: `${right - left}px`,
      zIndex: "30",
    });
  }

  function isHandoffMenu(element: HTMLElement) {
    return element.firstElementChild?.matches('button[aria-haspopup="menu"]');
  }

  document.addEventListener("register-handoff-element", (event) => {
    if (event instanceof CustomEvent && event.detail instanceof HTMLElement) {
      elements.add(event.detail);
      const id = event.detail.dataset.handoffId;
      if (id) unmatchedFades.get(id)?.cancel();
    }
  });

  function fadeUnmatchedElements() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const renderedIds = new Set<string>();
    const renderedElements = document.querySelectorAll<HTMLElement>(
      "[data-handoff-element][data-handoff-id]",
    );
    const duration = getTransitionDuration();

    for (const element of renderedElements) {
      const { handoffId } = element.dataset;
      if (!handoffId) continue;
      renderedIds.add(handoffId);
      if (incomingMeasurements.has(handoffId) || !isHandoffMenu(element))
        continue;

      element.animate(
        { opacity: [0, 1] },
        { duration, easing: "ease", fill: "backwards" },
      );
    }

    for (const [
      id,
      { bounds, menu, text, ...styles },
    ] of incomingMeasurements) {
      if (renderedIds.has(id) || !bounds || !text?.trim()) continue;

      const preview = document.createElement("span");
      preview.dataset.handoffFadeId = id;
      preview.toggleAttribute("data-handoff-menu", menu === true);
      preview.setAttribute("aria-hidden", "true");
      preview.textContent = text;
      applyBounds(preview, bounds);
      Object.assign(preview.style, styles);
      document.body.append(preview);

      const animation = preview.animate(
        { opacity: [1, 0] },
        { duration, easing: "ease", fill: "forwards" },
      );
      unmatchedFades.set(id, animation);
      const removePreview = () => {
        preview.remove();
        unmatchedFades.delete(id);
      };
      void animation.finished.then(removePreview, removePreview);
    }

    if (unmatchedFades.size) {
      window.addEventListener(
        "pagehide",
        () => {
          for (const animation of unmatchedFades.values()) animation.cancel();
        },
        { once: true },
      );
    }
  }

  if (incomingMeasurements.size) {
    const scheduleUnmatchedFades = () =>
      requestAnimationFrame(fadeUnmatchedElements);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scheduleUnmatchedFades, {
        once: true,
      });
    } else {
      scheduleUnmatchedFades();
    }
  }

  if (!customElements.get("handoff-element")) {
    const pendingArrivals = new Set<HandoffElement>();

    function renderArrivals() {
      const arrivals = [...pendingArrivals];
      pendingArrivals.clear();
      for (const element of arrivals) element.captureNewStyles();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (const element of arrivals) element.transitionToNewStyles();
    }

    class HandoffElement extends HTMLSpanElement {
      newStyles?: HandoffElementStyles;
      oldStyles?: HandoffElementStyles;

      constructor() {
        super();
      }

      captureNewStyles() {
        if (!this.isConnected) return;

        const computed = getComputedStyle(this);
        const { bottom, left, right, top } = this.getBoundingClientRect();
        const styles: HandoffElementStyles = {
          bounds: { bottom, left, right, top },
          display: computed.display,
        };
        for (const property of transferableStyles) {
          styles[property] = computed[property];
        }
        this.newStyles = styles;
      }

      connectedCallback() {
        if (!this.isConnected) return;
        this.toggleAttribute("data-handoff-element", true);
        this.dispatchEvent(
          new CustomEvent("register-handoff-element", {
            bubbles: true,
            detail: this,
          }),
        );

        const measurement = incomingMeasurements.get(
          this.dataset.handoffId ?? "",
        );
        if (!measurement || this.newStyles || pendingArrivals.has(this)) return;

        const { menu: _menu, text: _text, ...styles } = measurement;
        this.oldStyles = styles;
        pendingArrivals.add(this);
        if (pendingArrivals.size !== 1) return;
        if (document.readyState === "loading") {
          requestAnimationFrame(renderArrivals);
        } else {
          queueMicrotask(renderArrivals);
        }
      }

      transitionToNewStyles() {
        const scope = this as HandoffElement & {
          startViewTransition?: (update: () => void) => ViewTransition;
        };
        if (
          !this.isConnected ||
          !this.newStyles ||
          !this.oldStyles ||
          typeof scope.startViewTransition !== "function"
        ) {
          return;
        }

        const inlineStyles = this.getAttribute("style");
        const setInlineStyles = (value: null | string) => {
          if (value === null) this.removeAttribute("style");
          else this.setAttribute("style", value);
        };
        const inlineScope = this.newStyles.display === "inline";
        const display = this.style.display;
        const displayPriority = this.style.getPropertyPriority("display");
        if (inlineScope) this.style.display = "inline-block";
        const destinationStyles = inlineScope
          ? this.getAttribute("style")
          : inlineStyles;

        const { bounds, ...styles } = this.oldStyles;
        if (bounds) applyBounds(this, bounds);
        Object.assign(this.style, styles);
        const oldPosition = inlineScope ? this.getBoundingClientRect() : bounds;

        try {
          const transition = scope.startViewTransition(() =>
            setInlineStyles(destinationStyles),
          );

          void transition.ready
            .then(() => {
              if (!oldPosition || !this.isConnected) return;
              const { left, top } = this.getBoundingClientRect();
              const x = oldPosition.left - left;
              const y = oldPosition.top - top;
              if (x || y) {
                this.animate(
                  { translate: [`${x}px ${y}px`, "0px 0px"] },
                  {
                    duration: getTransitionDuration(),
                    easing: "ease",
                    pseudoElement: "::view-transition",
                  },
                );
              }
            })
            .catch(() => {});

          if (inlineScope) {
            const restoreDisplay = () => {
              this.style.setProperty("display", display, displayPriority);
              if (inlineStyles === null && !this.style.length) {
                this.removeAttribute("style");
              }
            };
            void transition.finished.then(restoreDisplay, restoreDisplay);
          }
        } catch {
          setInlineStyles(inlineStyles);
        }
      }
    }

    customElements.define("handoff-element", HandoffElement, {
      extends: "span",
    });
  }

  if (!customElements.get("handoff-link")) {
    customElements.define(
      "handoff-link",
      class HandoffLink extends HTMLAnchorElement {
        constructor() {
          super();

          const handleHandoff = (event: Event) => {
            if (event.type !== "click") return;

            event.preventDefault();

            const measurements = new Map<string, HandoffMeasurement>();

            const linkId =
              this.firstElementChild?.getAttribute("data-handoff-id");

            const connectedElements = [...elements].filter(
              (element) =>
                element.isConnected &&
                (element.dataset.handoffTransferBounds !== "false" ||
                  element.dataset.handoffTransferText !== "false" ||
                  Boolean(element.dataset.handoffTransferStyles)),
            );

            for (const element of connectedElements) {
              const id = element.dataset.handoffId;
              if (!id || (id === linkId && !this.contains(element))) continue;

              if (
                connectedElements.some(
                  (other) => other !== element && element.contains(other),
                )
              ) {
                continue;
              }

              const measurement: HandoffMeasurement = {};
              if (element.dataset.handoffTransferBounds !== "false") {
                const { bottom, left, right, top } =
                  element.getBoundingClientRect();
                if (!(bottom > top && right > left)) continue;
                measurement.bounds = { bottom, left, right, top };
              }

              const text =
                element.dataset.handoffTransferText === "false"
                  ? undefined
                  : element.textContent;
              if (text?.trim()) {
                measurement.text = text;
                if (isHandoffMenu(element)) measurement.menu = true;
              }

              const requestedStyles =
                element.dataset.handoffTransferStyles?.split(" ");
              if (requestedStyles?.length) {
                const style = getComputedStyle(element);
                for (const property of transferableStyles) {
                  if (requestedStyles.includes(property)) {
                    measurement[property] = style[property];
                  }
                }
              }

              if (Object.keys(measurement).length) {
                measurements.set(id, measurement);
              }
            }

            const destination = new URL(this.href);

            if (measurements.size) {
              const payload = Array.from(
                measurements,
                ([id, measurement]) =>
                  `${encodeURIComponent(id.toWellFormed())}=${encodeURIComponent(JSON.stringify(measurement))}`,
              ).join("|");
              destination.hash = HANDOFF_HASH_PREFIX + payload;
            }

            location.assign(destination.href);
          };

          this.addEventListener("click", handleHandoff);
          this.addEventListener("touchstart", handleHandoff);
        }
      },
      { extends: "a" },
    );
  }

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
      return elements;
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
export type initializeHandoff = typeof initializeHandoff;
