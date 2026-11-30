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
    text?: string;
  } & HandoffStyles;

  type HandoffElementStyles = {
    bounds: HandoffBounds;
    display: string;
    marginBottom: string;
    marginRight: string;
  } & HandoffStyles;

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
  const pendingVisibility = new Set<HTMLElement>();
  let revealDeadline: number;

  function hasVisualStyles(measurement: HandoffMeasurement) {
    return (
      measurement.bounds || transferableStyles.some((key) => measurement[key])
    );
  }

  function revealElement(element: HTMLElement) {
    if (!pendingVisibility.delete(element)) return;
    element.removeAttribute("data-handoff-pending");
    if (pendingVisibility.size) return;
    clearTimeout(revealDeadline);
    window.removeEventListener("pagehide", abandonArrival);
  }

  function abandonArrival() {
    incomingMeasurements.clear();
    for (const element of pendingVisibility) revealElement(element);
  }

  function stageElement(element: HTMLElement) {
    if (!pendingVisibility.size) {
      revealDeadline = window.setTimeout(abandonArrival, 250);
      window.addEventListener("pagehide", abandonArrival, { once: true });
    }
    pendingVisibility.add(element);
    element.classList.add("data-handoff-pending:invisible");
    element.setAttribute("data-handoff-pending", "");
  }

  function getTransitionDuration() {
    return Number(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--view-transition-duration-ms",
      ),
    );
  }

  function prepareContainerMovement(
    element: HTMLElement,
    source: HandoffBounds,
    target: HandoffBounds,
  ) {
    const computed = getComputedStyle(element);
    const from = {
      boxSizing: "border-box",
      height: `${source.bottom - source.top}px`,
      marginTop: computed.marginTop,
      translate: "none",
      width: `${source.right - source.left}px`,
    };
    const to = {
      boxSizing: "border-box",
      height: `${target.bottom - target.top}px`,
      marginTop: computed.marginTop,
      translate: computed.translate,
      width: `${target.right - target.left}px`,
    };
    const effect = new KeyframeEffect(element, [from, to], {
      duration: getTransitionDuration(),
      easing: "ease",
      fill: "both",
    });
    const movement = new Animation(effect, document.timeline);
    movement.currentTime = 0;
    const offsetY = source.top - element.getBoundingClientRect().top;
    from.marginTop = `${(Number.parseFloat(to.marginTop) || 0) + offsetY}px`;
    effect.setKeyframes([from, to]);
    const box = element.getBoundingClientRect();
    from.translate = `${source.left - box.left}px ${source.top - box.top}px`;
    effect.setKeyframes([from, to]);
    const cancel = () => movement.cancel();
    window.addEventListener("pagehide", cancel, { once: true });
    const finish = () => {
      window.removeEventListener("pagehide", cancel);
      movement.cancel();
    };
    void movement.finished.then(finish, finish);
    revealElement(element);
    return movement;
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

  document.addEventListener("register-handoff-element", (event) => {
    if (event instanceof CustomEvent && event.detail instanceof HTMLElement) {
      elements.add(event.detail);
      const id = event.detail.dataset.handoffId;
      if (id) unmatchedFades.get(id)?.cancel();
    }
  });

  function fadeUnmatchedElements() {
    if (!incomingMeasurements.size) return;
    const renderedElements = document.querySelectorAll<HTMLElement>(
      "[data-handoff-element][data-handoff-id]",
    );
    const renderedIds = new Set(
      Array.from(renderedElements, (element) => element.dataset.handoffId),
    );
    const duration = getTransitionDuration();

    for (const [id, { bounds, text, ...styles }] of incomingMeasurements) {
      if (renderedIds.has(id) || !bounds || !text?.trim()) continue;

      const preview = document.createElement("span");
      preview.className =
        "pointer-events-none flex items-center whitespace-nowrap select-none";
      preview.dataset.handoffFadeId = id;
      preview.setAttribute("aria-hidden", "true");
      preview.textContent = text;
      applyBounds(preview, bounds);
      Object.assign(preview.style, styles);
      const animation = preview.animate(
        { opacity: [1, 0] },
        { duration, easing: "ease", fill: "forwards" },
      );
      document.body.append(preview);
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

  if (!window.customElements) return;
  if (!customElements.get("handoff-element")) {
    const pendingArrivals = new Set<
      InstanceType<ReturnType<typeof createHandoffClass>>
    >();

    function renderArrivals() {
      const arrivals = [...pendingArrivals].filter((element) =>
        pendingVisibility.has(element),
      );
      if (arrivals.length && document.readyState === "loading") {
        let lastNode: Node = document.documentElement;
        while (lastNode.lastChild) lastNode = lastNode.lastChild;
        if (arrivals.some((element) => element.contains(lastNode))) {
          requestAnimationFrame(renderArrivals);
          return;
        }
      }
      pendingArrivals.clear();
      try {
        for (const element of arrivals) element.captureNewStyles();
        const containers = new Map<HTMLElement, Animation>();
        const documentOrder = arrivals.toSorted((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
            ? -1
            : 1,
        );
        for (const element of documentOrder) {
          const measurement = incomingMeasurements.get(
            element.dataset.handoffId ?? "",
          );
          const target = element.newStyles?.bounds;
          if (
            measurement?.bounds &&
            target &&
            Object.keys(measurement).length === 1 &&
            element.querySelector("[data-handoff-element][data-handoff-id]")
          ) {
            containers.set(
              element,
              prepareContainerMovement(element, measurement.bounds, target),
            );
          }
        }
        const leaves = arrivals.filter((element) => !containers.has(element));
        const origins = containers.size
          ? leaves.map((element) => element.getBoundingClientRect())
          : [];
        const ready = leaves.map((element, index) =>
          element.transitionToNewStyles(origins[index]),
        );
        if (containers.size) {
          void Promise.allSettled(ready).then(() => {
            for (const movement of containers.values()) {
              if (movement.playState === "paused") movement.play();
            }
          });
        }
      } finally {
        for (const element of arrivals) revealElement(element);
      }
    }

    const createHandoffClass = (NativeElement: typeof HTMLElement) =>
      class HandoffElement extends NativeElement {
        newStyles?: HandoffElementStyles;
        oldStyles?: Omit<HandoffMeasurement, "text">;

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
            marginBottom: computed.marginBottom,
            marginRight: computed.marginRight,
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

          const id = this.dataset.handoffId;
          if (!id || !incomingMeasurements.size) return;
          const measurement = incomingMeasurements.get(id);
          if (
            !measurement ||
            !hasVisualStyles(measurement) ||
            !("startViewTransition" in this) ||
            typeof this.startViewTransition !== "function" ||
            this.newStyles ||
            pendingArrivals.has(this)
          )
            return;

          const { text: _text, ...styles } = measurement;
          this.oldStyles = styles;
          stageElement(this);
          pendingArrivals.add(this);
          if (pendingArrivals.size !== 1) return;
          if (document.readyState === "loading") {
            requestAnimationFrame(renderArrivals);
          } else {
            queueMicrotask(renderArrivals);
          }
        }

        prepareInlineScope() {
          const baseline = document.createElement("span");
          baseline.style.cssText =
            "display:inline-block;width:0;height:0;vertical-align:baseline";
          try {
            this.after(baseline);
            const lineBaseline = baseline.getBoundingClientRect().top;
            this.append(baseline);
            const textBaseline = baseline.getBoundingClientRect().top;
            this.classList.add(
              "data-handoff-inline-scope:inline-block",
              "data-handoff-inline-scope:contain-layout",
              "data-handoff-inline-scope:align-(--handoff-baseline,baseline)",
            );
            this.toggleAttribute("data-handoff-inline-scope", true);
            const box = this.getBoundingClientRect();
            const baselineOffset =
              baseline.getBoundingClientRect().top - box.bottom;
            this.style.setProperty(
              "--handoff-baseline",
              `${baselineOffset + lineBaseline - textBaseline}px`,
            );
            return box;
          } finally {
            baseline.remove();
          }
        }

        transitionToNewStyles(layoutOrigin?: HandoffBounds) {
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

          const target = this.newStyles.bounds;
          const origin = layoutOrigin ?? target;
          const fragments = this.getClientRects();
          if (!fragments.length) return;
          let width = target.right - target.left;
          let height = target.bottom - target.top;
          if (width <= 0 || height <= 0) return;

          const inline = this.newStyles.display === "inline";
          if (inline && fragments.length > 1) {
            const source = this.oldStyles.bounds;
            if (source && typeof this.animate === "function") {
              this.animate(
                {
                  left: [`${source.left - origin.left}px`, "0px"],
                  position: ["relative", "relative"],
                  top: [`${source.top - origin.top}px`, "0px"],
                },
                {
                  duration: getTransitionDuration(),
                  easing: "ease",
                  fill: "backwards",
                },
              );
            }
            revealElement(this);
            return;
          }
          const original = this.getAttribute("style");
          const restore = (value: null | string) => {
            if (value === null) this.removeAttribute("style");
            else this.setAttribute("style", value);
          };

          const clearInlineScope = () => {
            this.removeAttribute("data-handoff-inline-scope");
            this.style.removeProperty("--handoff-baseline");
            if (original === null && !this.style.length)
              this.removeAttribute("style");
          };

          try {
            if (inline) {
              const box = this.prepareInlineScope();
              width = box.width;
              height = box.height;
            }
            const destination = this.getAttribute("style");
            const { bounds, ...typography } = this.oldStyles;
            const source = bounds ?? target;
            const sourceWidth = source.right - source.left;
            const sourceHeight = source.bottom - source.top;
            Object.assign(this.style, typography, {
              boxSizing: "border-box",
              marginBottom: `calc(${this.newStyles.marginBottom} + ${height - sourceHeight}px)`,
              marginRight: `calc(${this.newStyles.marginRight} + ${width - sourceWidth}px)`,
              maxHeight: `${sourceHeight}px`,
              maxWidth: `${sourceWidth}px`,
              minHeight: `${sourceHeight}px`,
              minWidth: `${sourceWidth}px`,
              translate: "none",
            });

            const box = this.getBoundingClientRect();
            const x = source.left - box.left;
            const y = source.top - box.top;
            this.style.translate = `${x}px ${y}px`;
            revealElement(this);

            let staged = true;
            let movement: Animation | undefined;
            const restoreDestination = () => {
              if (!staged) return;
              staged = false;
              restore(destination);
            };
            const transition = scope.startViewTransition(() => {
              if (!staged) return;
              restoreDestination();
              if (!this.isConnected || typeof this.animate !== "function")
                return;
              movement = this.animate(
                {
                  translate: [
                    `${source.left - origin.left}px ${source.top - origin.top}px`,
                    "0px 0px",
                  ],
                },
                {
                  composite: "add",
                  duration: getTransitionDuration(),
                  easing: "ease",
                  fill: "both",
                },
              );
              movement.pause();
              movement.currentTime = 0;
            });
            const finish = () => {
              restoreDestination();
              movement?.cancel();
              movement = undefined;
              if (inline) clearInlineScope();
              window.removeEventListener("pagehide", skip);
            };
            const skip = () => {
              transition.skipTransition();
              finish();
            };
            window.addEventListener("pagehide", skip, { once: true });
            void transition.finished.then(finish, finish);
            void transition.ready.then(() => movement?.play(), finish);
            return transition.ready;
          } catch {
            if (inline) clearInlineScope();
            restore(original);
          }
        }
      };

    try {
      customElements.define(
        "handoff-element",
        createHandoffClass(HTMLSpanElement),
        {
          extends: "span",
        },
      );
      defineNativeHandoff("nav");
    } catch {
      return;
    }

    function defineNativeHandoff(tag: string) {
      const name = `handoff-element-${tag}`;
      if (tag.includes("-") || customElements.get(name)) return;
      const NativeElement = document.createElement(tag)
        .constructor as typeof HTMLElement;
      customElements.define(name, createHandoffClass(NativeElement), {
        extends: tag,
      });
    }

    const selector = "[data-handoff-element]:not(:defined)";
    function registerNativeHandoffs(root: Element | Document) {
      if (root instanceof HTMLElement && root.matches(selector)) {
        defineNativeHandoff(root.localName);
      }
      for (const element of root.querySelectorAll<HTMLElement>(selector)) {
        defineNativeHandoff(element.localName);
      }
    }

    registerNativeHandoffs(document);
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement) registerNativeHandoffs(node);
        }
      }
    }).observe(document, { childList: true, subtree: true });
  }

  if (
    incomingMeasurements.size &&
    typeof Element.prototype.animate === "function"
  ) {
    const span = document.createElement("span", { is: "handoff-element" });
    const constructor = customElements.get("handoff-element");
    if (!constructor || !(span instanceof constructor)) return;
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

              const boundsOnly =
                element.dataset.handoffTransferBounds === "true" &&
                element.dataset.handoffTransferText === "false" &&
                !element.dataset.handoffTransferStyles;
              if (
                !boundsOnly &&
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
              if (text?.trim()) measurement.text = text;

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
