export default function initializeHandoff() {
  const elements = new Set<HTMLElement>();
  document.addEventListener("register-handoff-element", (event) => {
    if (event instanceof CustomEvent && event.detail instanceof HTMLElement) {
      elements.add(event.detail);
    }
  });

  if (!customElements.get("handoff-element")) {
    customElements.define(
      "handoff-element",
      class HandoffElement extends HTMLElement {
        constructor() {
          super();
          console.debug("handoff-element constructed");
        }
        connectedCallback() {
          const computedStyles = getComputedStyle(this);
          console.debug("handoff-element connected", {
            boundingClientRect: this.getBoundingClientRect(),
            computedStyles,
            viewTransitionName: computedStyles.getPropertyValue(
              "view-transition-name",
            ),
          });
          this.dispatchEvent(
            new CustomEvent("register-handoff-element", {
              bubbles: true,
              detail: this,
            }),
          );
        }
      },
    );
  }

  if (!customElements.get("handoff-link")) {
    customElements.define(
      "handoff-link",
      class HandoffLink extends HTMLAnchorElement {
        constructor() {
          super();
        }
      },
    );
  }

  const HANDOFF_HASH_PREFIX = "#__::handoff::&";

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
