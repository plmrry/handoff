export default function initializeHandoff() {
  const HANDOFF_HASH_PREFIX = "#__::handoff::";

  const elements = new Set<HTMLElement>();

  document.addEventListener("register-handoff-element", (event) => {
    if (event instanceof CustomEvent && event.detail instanceof HTMLElement) {
      elements.add(event.detail);
      console.debug("Registered handoff element:", event.detail);
    }
  });

  if (!customElements.get("handoff-element-old")) {
    const incomingRectangles = new Map<
      string,
      { height: number; left: number; top: number; width: number }
    >();
    const hash = location.hash;
    if (hash.startsWith(HANDOFF_HASH_PREFIX)) {
      for (const entry of hash.slice(HANDOFF_HASH_PREFIX.length).split("|")) {
        const separator = entry.indexOf("=");
        if (separator <= 0) continue;

        const coordinates = entry.slice(separator + 1).split(",");
        if (
          coordinates.length !== 4 ||
          coordinates.some((coordinate) => !coordinate.trim())
        ) {
          continue;
        }

        const [top, left, bottom, right] = coordinates.map(Number);
        const width = right - left;
        const height = bottom - top;
        if (
          ![top, left, width, height].every(Number.isFinite) ||
          width <= 0 ||
          height <= 0
        ) {
          continue;
        }

        try {
          const id = decodeURIComponent(entry.slice(0, separator));
          incomingRectangles.set(id, { height, left, top, width });
        } catch {
          continue;
        }
      }
    }

    customElements.define(
      "handoff-element-old",
      class extends HTMLElement {
        connectedCallback() {
          const id = this.dataset.handoffId;
          const rectangle = id ? incomingRectangles.get(id) : undefined;
          if (!rectangle) return;

          const { height, left, top, width } = rectangle;
          Object.assign(this.style, {
            backgroundColor: "red",
            height: `${height}px`,
            left: `${left}px`,
            pointerEvents: "none",
            position: "fixed",
            top: `${top}px`,
            width: `${width}px`,
            zIndex: "30",
          });
        }
      },
    );

    if (incomingRectangles.size) {
      const oldElements = document.createDocumentFragment();
      for (const id of incomingRectangles.keys()) {
        const oldElement = document.createElement("handoff-element-old");
        oldElement.dataset.handoffElementOld = "";
        oldElement.dataset.handoffId = id;
        oldElements.append(oldElement);
      }
      document.body.prepend(oldElements);
    }
  }

  if (!customElements.get("handoff-element")) {
    customElements.define(
      "handoff-element",
      class HandoffElement extends HTMLSpanElement {
        constructor() {
          super();
        }
        connectedCallback() {
          console.debug("handoff-element connected");
          this.dispatchEvent(
            new CustomEvent("register-handoff-element", {
              bubbles: true,
              detail: this,
            }),
          );
        }
      },
      { extends: "span" },
    );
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

            console.debug("Handoff event triggered:", {
              event,
            });

            const rectangles = new Map<string, string>();
            
            const linkId =
              this.firstElementChild?.getAttribute("data-handoff-id");

            const connectedElements = [...elements].filter(
              (element) => element.isConnected,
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

              const { bottom, left, right, top } =
                element.getBoundingClientRect();

              if (bottom > top && right > left) {
                rectangles.set(id, [top, left, bottom, right].join(","));
              }
            }

            const destination = new URL(this.href);

            if (rectangles.size) {
              const payload = Array.from(
                rectangles,
                ([id, rectangle]) =>
                  `${encodeURIComponent(id.toWellFormed())}=${rectangle}`,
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
