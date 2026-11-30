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
  const cancelPreviews = new Map<string, () => void>();
  const pendingVisibility = new Set<HTMLElement>();
  let acceptingEntrances = incomingMeasurements.size > 0;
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
    acceptingEntrances = false;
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
      if (id) cancelPreviews.get(id)?.();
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

    for (const [id, { bounds, text, ...styles }] of incomingMeasurements) {
      if (renderedIds.has(id) || !bounds || !text?.trim()) continue;

      const preview = document.createElement("span");
      if (
        !("startViewTransition" in preview) ||
        typeof preview.startViewTransition !== "function"
      )
        return;
      preview.className =
        "pointer-events-none flex items-center whitespace-nowrap select-none";
      preview.dataset.handoffFadeId = id;
      preview.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = text;
      preview.append(label);
      applyBounds(preview, bounds);
      Object.assign(preview.style, styles);
      document.body.append(preview);
      try {
        const transition: ViewTransition = preview.startViewTransition(() => {
          label.style.opacity = "0";
        });
        const removePreview = () => {
          if (!cancelPreviews.delete(id)) return;
          window.removeEventListener("pagehide", cancel);
          preview.remove();
        };
        const cancel = () => {
          transition.skipTransition();
          removePreview();
        };
        cancelPreviews.set(id, cancel);
        window.addEventListener("pagehide", cancel, { once: true });
        void transition.ready.catch(removePreview);
        void transition.finished.then(removePreview, removePreview);
      } catch {
        preview.remove();
      }
    }
  }

  if (!window.customElements) return;
  if (!customElements.get("handoff-element")) {
    const pendingArrivals = new Set<HTMLElement>();
    const handled = new WeakSet<HTMLElement>();

    function findScope(element: HTMLElement) {
      const explicit = element.parentElement?.closest<HTMLElement>(
        "[data-handoff-scope]",
      );
      if (explicit) return explicit;
      let anchor = element;
      let ancestor = anchor.parentElement?.closest<HTMLElement>(
        "[data-handoff-element]",
      );
      while (ancestor) {
        anchor = ancestor;
        ancestor = anchor.parentElement?.closest<HTMLElement>(
          "[data-handoff-element]",
        );
      }
      let scope = anchor.parentElement;
      while (
        scope &&
        ["inline", "contents"].includes(getComputedStyle(scope).display)
      ) {
        scope = scope.parentElement;
      }
      return scope;
    }

    function measure(element: HTMLElement, incoming?: HandoffMeasurement) {
      const style = getComputedStyle(element);
      return {
        element,
        incoming,
        target: element.getBoundingClientRect(),
        original: element.getAttribute("style"),
        display: style.display,
        marginBottom: style.marginBottom,
        marginRight: style.marginRight,
        marginTop: style.marginTop,
        fragmented: element.getClientRects().length > 1,
      };
    }

    function transitionScope(
      scope: HTMLElement,
      entries: ReturnType<typeof measure>[],
    ) {
      if (
        !("startViewTransition" in scope) ||
        typeof scope.startViewTransition !== "function" ||
        scope.hasAttribute("data-handoff-running")
      )
        return;

      const originalScopeStyle = scope.getAttribute("style");
      const restoreStyle = (element: HTMLElement, original: string | null) => {
        if (original === null) element.removeAttribute("style");
        else element.setAttribute("style", original);
      };
      const flowEntry = entries.find(
        ({ element, incoming }) =>
          scope.childElementCount === 1 &&
          element.parentElement === scope &&
          incoming?.bounds &&
          Object.keys(incoming).length === 1 &&
          element.querySelector("[data-handoff-element]"),
      );
      const endHeight = flowEntry ? scope.getBoundingClientRect().height : 0;
      let transition: ViewTransition | undefined;
      let finished = false;
      let staged = true;
      const restoreEntries = () => {
        if (!staged) return;
        staged = false;
        for (const { element, original } of entries)
          restoreStyle(element, original);
      };
      const finish = () => {
        if (finished) return;
        finished = true;
        window.removeEventListener("pagehide", cancel);
        scope.removeAttribute("data-handoff-running");
        if (flowEntry) {
          scope.removeAttribute("data-handoff-flow");
          restoreStyle(scope, originalScopeStyle);
        }
        restoreEntries();
        for (const { element } of entries)
          element.removeAttribute("data-handoff-snapshot");
      };
      const cancel = () => {
        transition?.skipTransition();
        finish();
      };

      try {
        scope.setAttribute("data-handoff-running", "");
        for (const entry of entries) {
          const {
            element,
            display,
            incoming,
            target,
            marginBottom,
            marginRight,
            fragmented,
          } = entry;
          if (!incoming) {
            element.style.visibility = "hidden";
            revealElement(element);
            continue;
          }
          const { bounds = target, text: _text, ...typography } = incoming;
          element.setAttribute("data-handoff-snapshot", "");
          if (fragmented) {
            Object.assign(element.style, {
              position: "relative",
              left: "0px",
              top: "0px",
            });
            continue;
          }
          if (display === "inline") element.style.display = "inline-block";
          const width = bounds.right - bounds.left;
          const height = bounds.bottom - bounds.top;
          Object.assign(element.style, typography, {
            boxSizing: "border-box",
            minWidth: `${width}px`,
            maxWidth: `${width}px`,
            minHeight: `${height}px`,
            maxHeight: `${height}px`,
            translate: "none",
          });
          if (entry !== flowEntry) {
            element.style.marginRight = `calc(${marginRight} + ${target.width - width}px)`;
            element.style.marginBottom = `calc(${marginBottom} + ${target.height - height}px)`;
          }
        }
        for (const entry of entries) {
          const { element, incoming, target, fragmented } = entry;
          if (!incoming) continue;
          const bounds = incoming.bounds ?? target;
          if (entry === flowEntry) {
            const y = bounds.top - element.getBoundingClientRect().top;
            element.style.marginTop = `${(Number.parseFloat(entry.marginTop) || 0) + y}px`;
          }
          const box = element.getBoundingClientRect();
          const x = bounds.left - box.left;
          const y = bounds.top - box.top;
          if (fragmented) {
            element.style.left = `${x}px`;
            element.style.top = `${y}px`;
          } else {
            element.style.translate = `${x}px ${y}px`;
          }
          revealElement(element);
        }
        if (flowEntry) {
          scope.setAttribute("data-handoff-flow", "");
          const startHeight = scope.getBoundingClientRect().height;
          scope.style.setProperty("--handoff-flow-size", `${startHeight}px`);
          scope.style.setProperty("--handoff-flow-end", `${endHeight}px`);
          scope.style.height = `${startHeight}px`;
        }
        const active: ViewTransition = scope.startViewTransition(() => {
          if (finished) return;
          restoreEntries();
          for (const { element, incoming } of entries) {
            if (!incoming) element.setAttribute("data-handoff-snapshot", "");
          }
          if (flowEntry)
            scope.style.setProperty("--handoff-flow-size", `${endHeight}px`);
        });
        transition = active;
        window.addEventListener("pagehide", cancel, { once: true });
        void active.ready.then(() => {
          if (flowEntry && !finished) scope.style.height = "auto";
        }, finish);
        void active.finished.then(finish, finish);
      } catch {
        finish();
      }
    }

    function renderArrivals() {
      const arrivals = [...pendingArrivals].filter((element) =>
        pendingVisibility.has(element),
      );
      if (arrivals.length && document.readyState === "loading") {
        let lastNode: Node = document.documentElement;
        while (lastNode.lastChild) lastNode = lastNode.lastChild;
        if (
          arrivals.some((element) =>
            (element.closest("[data-handoff-scope]") ?? element).contains(
              lastNode,
            ),
          )
        ) {
          requestAnimationFrame(renderArrivals);
          return;
        }
      }
      pendingArrivals.clear();
      try {
        const scopes = new Map<HTMLElement, ReturnType<typeof measure>[]>();
        for (const element of arrivals) {
          if (!element.isConnected) continue;
          const scope = findScope(element);
          if (!scope) continue;
          const incoming = incomingMeasurements.get(
            element.dataset.handoffId ?? "",
          );
          const entry = measure(element, incoming);
          if (entry.target.width <= 0 || entry.target.height <= 0) continue;
          const group = scopes.get(scope);
          if (group) group.push(entry);
          else scopes.set(scope, [entry]);
        }
        for (const [scope, entries] of scopes) {
          entries.sort((a, b) =>
            a.element.compareDocumentPosition(b.element) &
            Node.DOCUMENT_POSITION_FOLLOWING
              ? -1
              : 1,
          );
          transitionScope(scope, entries);
        }
      } finally {
        for (const element of arrivals) revealElement(element);
      }
    }

    const createHandoffClass = (NativeElement: typeof HTMLElement) =>
      class HandoffElement extends NativeElement {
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
          if (!id) return;
          const measurement = incomingMeasurements.get(id);
          if (
            (measurement
              ? !hasVisualStyles(measurement)
              : !acceptingEntrances) ||
            !("startViewTransition" in this) ||
            typeof this.startViewTransition !== "function" ||
            handled.has(this)
          )
            return;
          handled.add(this);
          stageElement(this);
          pendingArrivals.add(this);
          if (pendingArrivals.size !== 1) return;
          if (document.readyState === "loading")
            requestAnimationFrame(renderArrivals);
          else queueMicrotask(renderArrivals);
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

  if (incomingMeasurements.size) {
    const span = document.createElement("span", { is: "handoff-element" });
    const constructor = customElements.get("handoff-element");
    if (!constructor || !(span instanceof constructor)) return;
    const scheduleUnmatchedFades = () => {
      acceptingEntrances = false;
      requestAnimationFrame(fadeUnmatchedElements);
    };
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
