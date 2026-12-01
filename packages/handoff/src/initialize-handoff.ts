export default function initializeHandoff() {
  const prefix = "#__::handoff::";
  function takeHandoffFragment() {
    const fragment = location.hash;
    if (!fragment.startsWith(prefix)) return "";
    const current = new URL(location.href);
    current.hash = "";
    history.replaceState(history.state, "", current);
    return fragment.slice(prefix.length);
  }

  const incoming = takeHandoffFragment();
  const transferableStyles = [
    "fontFamily",
    "fontSize",
    "fontStyle",
    "fontWeight",
    "letterSpacing",
    "lineHeight",
    "textTransform",
  ] as const;

  type Participant = {
    axis?: "block" | "inline";
    bounds?: Pick<DOMRect, "bottom" | "left" | "right" | "top">;
    styles: Partial<
      Pick<CSSStyleDeclaration, (typeof transferableStyles)[number]>
    >;
    text?: string;
  };

  /**
   * Reads the incoming handoff measurements.
   *
   * The handoff URL fragment contains pipe-separated `id=value` entries
   * with URL-encoded JSON values. Entries that fail to parse are skipped.
   *
   * @returns A map of measurements keyed by the IDs in the fragment.
   */
  function getOldElements() {
    const elements = new Map<
      string,
      { preview?: HTMLSpanElement } & Participant
    >();
    for (const entry of incoming.split("|")) {
      const [id, value] = entry.split("=");
      if (!id || !value) continue;
      try {
        const decoded = decodeURIComponent(value).trim();
        let payload;
        if (decoded.startsWith("{")) {
          payload = JSON.parse(decoded);
        } else {
          const coordinates = decoded.split(",");
          if (
            coordinates.length !== 4 ||
            coordinates.some((part) => !part.trim())
          )
            continue;
          const [top, left, bottom, right] = coordinates.map(Number);
          payload = { bottom, left, right, top };
        }
        const axis = payload.axis;
        if (axis !== undefined && axis !== "block" && axis !== "inline")
          continue;
        const { bottom, left, right, top } = payload.bounds ?? payload;
        const bounds =
          [bottom, left, right, top].every(Number.isFinite) &&
          right > left &&
          bottom > top
            ? { bottom, left, right, top }
            : undefined;
        const styles: Participant["styles"] = {};
        for (const field of transferableStyles) {
          const style = payload.styles?.[field] ?? payload[field];
          if (typeof style === "string" && style) styles[field] = style;
        }
        const text =
          typeof payload.text === "string" ? payload.text : undefined;
        if (!bounds && text === undefined && !Object.keys(styles).length)
          continue;
        elements.set(decodeURIComponent(id), {
          axis,
          bounds,
          styles,
          text,
        });
      } catch {
        continue;
      }
    }
    return elements;
  }

  const oldElements = getOldElements();
  const cancelTransitions = new Set<() => void>();

  function runArrival(
    element: Pick<HandoffElement, "startViewTransition">,
    update?: () => void,
    cleanup?: () => void,
  ) {
    let transition: undefined | ViewTransition;
    const finish = () => {
      if (cancelTransitions.delete(cancel)) cleanup?.();
    };
    const cancel = () => {
      finish();
      transition?.skipTransition();
    };
    cancelTransitions.add(cancel);
    try {
      transition = element.startViewTransition(() => {
        if (cancelTransitions.has(cancel)) update?.();
      });
      void transition.ready.catch(() => {});
      void transition.finished.then(finish, finish);
      return transition;
    } catch {
      finish();
    }
  }

  class HandoffElement extends HTMLSpanElement {
    declare startViewTransition: (update: () => void) => ViewTransition;
    get axis() {
      const axis = this.dataset.handoffAxis;
      return axis === "block" || axis === "inline" ? axis : undefined;
    }
    get handoffId() {
      return this.dataset.handoffId ?? this.id;
    }

    private arrivalStarted = false;

    private resize?: ResizeObserver;

    arriveNew(surface: HTMLSpanElement, old: Participant) {
      if (oldElements.get(this.handoffId) !== old) return;
      const destination = this.getBoundingClientRect();
      if (!destination.width || !destination.height) return;
      this.resize?.disconnect();
      this.arrivalStarted = true;
      const bounds = old.bounds ?? destination;
      const content = surface.attachShadow({ mode: "open" });
      const hasNestedElements = !!this.querySelector("[data-handoff-element]");
      const computed = getComputedStyle(this);
      const useRelativePosition = computed.position === "static";
      for (const property of [
        "border-top",
        "border-right",
        "border-bottom",
        "border-left",
        "border-radius",
        "padding",
        "align-items",
        "justify-content",
        "text-decoration",
        "display",
      ]) {
        surface.style.setProperty(
          property,
          computed.getPropertyValue(property),
        );
      }
      surface.style.color = computed.color;
      if (!hasNestedElements) {
        surface.style.background = computed.background;
        surface.style.boxShadow = computed.boxShadow;
      }
      if (old.text !== undefined) {
        content.textContent = old.text;
      } else if (!hasNestedElements) {
        for (const child of this.childNodes) {
          if (child !== surface) content.append(child.cloneNode(true));
        }
      }
      Object.assign(surface.style, old.styles);
      const left = -this.clientLeft;
      const top = -this.clientTop;
      Object.assign(surface.style, {
        height: old.bounds ? `${bounds.bottom - bounds.top}px` : "auto",
        left: `${left + bounds.left - destination.left}px`,
        top: `${top + bounds.top - destination.top}px`,
        width: old.bounds ? `${bounds.right - bounds.left}px` : "max-content",
      });
      if (useRelativePosition) this.dataset.handoffRelative = "";
      this.dataset.handoffPhase = hasNestedElements ? "box" : "old";
      surface.hidden = false;
      runArrival(
        this,
        () => {
          if (old.bounds) {
            const captured = surface.getBoundingClientRect();
            this.style.setProperty(
              "--handoff-capture-offset",
              `${old.bounds.left - captured.left}px ${old.bounds.top - captured.top}px`,
            );
          }
          if (hasNestedElements) {
            content.replaceChildren();
            const target = this.getBoundingClientRect();
            Object.assign(surface.style, {
              height: `${target.height}px`,
              left: `${left}px`,
              top: `${top}px`,
              width: `${target.width}px`,
            });
          } else {
            surface.hidden = true;
            this.dataset.handoffPhase = "new";
          }
        },
        () => {
          surface.hidden = true;
          content.replaceChildren();
          surface.removeAttribute("style");
          this.style.removeProperty("--handoff-capture-offset");
          delete this.dataset.handoffPhase;
          delete this.dataset.handoffRelative;
        },
      );
    }

    connectedCallback() {
      if (
        typeof this.startViewTransition === "function" &&
        !this.arrivalStarted &&
        oldElements.size &&
        this.handoffId.startsWith("header-menu-") &&
        !oldElements.has(this.handoffId)
      )
        this.dataset.handoffEnter = "";
    }

    disconnectedCallback() {
      this.resize?.disconnect();
      this.resize = undefined;
    }

    measure(): Participant | undefined {
      if (!this.handoffId) return;
      const bounds =
        this.dataset.handoffTransferBounds === "false"
          ? undefined
          : this.getBoundingClientRect();
      if (bounds && (!bounds.width || !bounds.height)) return;
      /**
       * Pick the styles from `getComputedStyle` based on the fields
       * specified in `data-handoff-transfer-styles`.
       */
      const styles: Participant["styles"] = {};
      const fields = this.dataset.handoffTransferStyles?.match(/\S+/g);
      if (fields) {
        const computed = getComputedStyle(this);
        for (const field of transferableStyles) {
          if (fields.includes(field)) styles[field] = computed[field];
        }
      }
      /**
       * If requested, get the text.
       */
      const text =
        this.dataset.handoffTransferText === "false"
          ? undefined
          : this.textContent?.trim() || undefined;
      if (!bounds && text === undefined && !Object.keys(styles).length) return;
      return {
        axis: this.axis,
        bounds,
        styles,
        text,
      };
    }
    observeSurface(surface: HTMLSpanElement) {
      if (this.arrivalStarted || typeof this.startViewTransition !== "function")
        return;
      if (this.hasAttribute("data-handoff-enter")) {
        this.arrivalStarted = true;
        const reveal = () => {
          delete this.dataset.handoffEnter;
        };
        runArrival(this, reveal, reveal);
        return;
      }
      const old = oldElements.get(this.handoffId);
      old?.preview?.remove();
      if (!old || (old.axis && old.axis !== this.axis)) return;
      this.resize?.disconnect();
      this.resize = new ResizeObserver(() => this.arriveNew(surface, old));
      this.resize.observe(this);
    }
  }

  customElements.define("handoff-element", HandoffElement, { extends: "span" });
  customElements.define(
    "handoff-surface",
    class extends HTMLSpanElement {
      connectedCallback() {
        const host = this.parentElement;
        if (host instanceof HandoffElement) host.observeSurface(this);
      }
    },
    { extends: "span" },
  );
  customElements.define(
    "handoff-link",
    class extends HTMLAnchorElement {
      constructor() {
        super();
        this.addEventListener("click", (event) => {
          if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.altKey ||
            event.shiftKey ||
            this.hasAttribute("download") ||
            (this.target && this.target !== "_self")
          )
            return;
          const entries: string[] = [];
          for (const element of document.querySelectorAll(
            "[data-handoff-element]",
          )) {
            if (!(element instanceof HandoffElement)) continue;
            const participant = element.measure();
            if (!participant) continue;
            const id = encodeURIComponent(element.handoffId.toWellFormed());
            const measurement = encodeURIComponent(JSON.stringify(participant));
            entries.push(`${id}=${measurement}`);
          }
          const destination = new URL(this.href);
          if (entries.length) destination.hash = prefix + entries.join("|");
          event.preventDefault();
          takeHandoffFragment();
          location.assign(destination.href);
        });
      }
    },
    { extends: "a" },
  );
  function fadeMissingElements() {
    const liveIds = new Set(
      Array.from(
        document.querySelectorAll<HandoffElement>("[data-handoff-element]"),
        (element) => element.handoffId,
      ),
    );
    for (const [id, old] of oldElements) {
      const { bounds, text } = old;
      if (liveIds.has(id) || !bounds || !text?.trim()) continue;

      const preview = new HandoffElement();
      preview.dataset.handoffFadeId = id;
      preview.inert = true;
      Object.assign(preview.style, old.styles, {
        height: `${bounds.bottom - bounds.top}px`,
        left: `${bounds.left}px`,
        top: `${bounds.top}px`,
        width: `${bounds.right - bounds.left}px`,
      });
      const label = document.createElement("span");
      label.textContent = text;
      preview.append(label);
      document.body.append(preview);
      old.preview = preview;
      runArrival(
        preview,
        () => label.remove(),
        () => {
          preview.remove();
          delete old.preview;
        },
      );
    }
  }

  window.addEventListener("pagehide", () => {
    for (const cancel of cancelTransitions) cancel();
  });
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  window.addEventListener("pageshow", (event) => {
    if (
      (!event.persisted && navigation?.type !== "back_forward") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const body = document.body as HTMLElement &
      Pick<HandoffElement, "startViewTransition">;
    if (typeof body.startViewTransition !== "function") return;
    runArrival(body)?.types.add("handoff-restore");
  });

  if (
    oldElements.size &&
    typeof HandoffElement.prototype.startViewTransition === "function"
  ) {
    window.addEventListener(
      "pagehide",
      () => {
        oldElements.clear();
        for (const element of document.querySelectorAll(
          "[data-handoff-element]",
        )) {
          if (!(element instanceof HandoffElement)) continue;
          element.disconnectedCallback();
          delete element.dataset.handoffEnter;
        }
      },
      { once: true },
    );
    if (document.readyState === "loading")
      document.addEventListener("readystatechange", fadeMissingElements, {
        once: true,
      });
    else fadeMissingElements();
  }
}
export type initializeHandoff = typeof initializeHandoff;
