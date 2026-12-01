import type {
  createHandoffFragmentCodec,
  HandoffMeasurement,
  HandoffStyle,
} from "./handoff-fragment";

export default function initializeHandoff(
  codec: ReturnType<typeof createHandoffFragmentCodec>,
) {
  if (customElements.get("handoff-element")) return;

  function takeFragment() {
    const hash = location.hash;
    if (!codec.isHandoff(hash)) return "";
    const url = new URL(location.href);
    const target = codec.readScrollTarget(hash);
    url.hash = target ? encodeURIComponent(target.id) : "";
    history.replaceState(history.state, "", url);
    return hash;
  }

  const fragment = takeFragment();
  const incoming = codec.read(fragment, window.scrollX, window.scrollY);
  let scrollTarget = codec.readScrollTarget(fragment);
  const waitFor =
    document.currentScript?.getAttribute("data-handoff-wait-for") ||
    scrollTarget?.id;
  let waitingForMarkup = Boolean(incoming.size && waitFor);
  if (waitingForMarkup && waitFor) {
    const expected = document.createElement("link");
    expected.rel = "expect";
    expected.href = `#${encodeURIComponent(waitFor)}`;
    expected.setAttribute("blocking", "render");
    document.head.append(expected);
  }
  const previews = new Map<string, HTMLSpanElement>();
  const cancelTransitions = new Set<() => void>();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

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

  function hideCapturedElement(element: HTMLElement) {
    element.style.visibility = "hidden";
    element.style.viewTransitionName = "none";
  }

  function isLabelStyle(key: HandoffStyle) {
    return (
      key.startsWith("font") ||
      key.startsWith("text") ||
      key === "labelColor" ||
      key === "lineHeight" ||
      key === "letterSpacing"
    );
  }

  function applyStyles(
    frame: HTMLElement,
    label: HTMLElement,
    styles: HandoffMeasurement["styles"],
  ) {
    for (const key of codec.styles) {
      const value = styles[key];
      if (value) {
        const element = isLabelStyle(key) ? label : frame;
        element.style.setProperty(codec.properties[key], value);
      }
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

    get label() {
      return this.querySelector<HTMLElement>(":scope > [data-handoff-label]");
    }

    private resize?: ResizeObserver;

    private settledStyles?: HandoffMeasurement["styles"];

    private started = false;

    connectedCallback() {
      if (
        !incoming.size ||
        typeof this.startViewTransition !== "function" ||
        reducedMotion.matches ||
        this.started
      )
        return;

      const old = incoming.get(this.handoffId);
      if (old) {
        previews.get(this.handoffId)?.remove();
        previews.delete(this.handoffId);
        if (!old.axis || old.axis === this.axis)
          this.dataset.handoffPending = "";
      } else if (
        this.hasAttribute("data-handoff-box") ||
        this.handoffId.startsWith("header-menu-")
      ) {
        this.dataset.handoffEnter = "";
      }
    }

    disconnectedCallback() {
      this.resize?.disconnect();
      this.resize = undefined;
      delete this.dataset.handoffPending;
      delete this.dataset.handoffEnter;
    }

    measure(): HandoffMeasurement | undefined {
      if (!this.handoffId) return;
      let bounds: HandoffMeasurement["bounds"];
      if (this.dataset.handoffTransferBounds !== "false") {
        const rect = this.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        bounds = {
          height: rect.height,
          width: rect.width,
          x: rect.left + scrollX,
          y: rect.top + scrollY,
        };
      }
      const styles = this.settledStyles ?? this.readStyles();
      const artwork =
        this.dataset.handoffTransferArtwork !== "false"
          ? this.dataset.handoffArtwork
          : undefined;
      let text: string | undefined;
      if (
        !this.dataset.handoffArtwork &&
        this.dataset.handoffTransferText !== "false"
      ) {
        const label = this.label;
        const range = document.createRange();
        range.selectNodeContents(label ?? this);
        const surface = this.querySelector(":scope > [data-handoff-surface]");
        if (!label && surface) range.setEndBefore(surface);
        const originalText = range.toString();
        if (originalText.trim()) text = originalText;
      }
      if (
        !artwork &&
        !bounds &&
        text === undefined &&
        !Object.keys(styles).length
      )
        return;
      return {
        artwork,
        axis: this.axis,
        bounds,
        box: this.hasAttribute("data-handoff-box") || undefined,
        styles,
        text,
      };
    }

    observeSurface(surface: HTMLSpanElement, parsed = false) {
      if (this.started || waitingForMarkup) return;
      if (this.hasAttribute("data-handoff-enter")) {
        this.started = true;
        const reveal = () => {
          delete this.dataset.handoffEnter;
        };
        runArrival(this, reveal, reveal);
        return;
      }
      if (!this.hasAttribute("data-handoff-pending")) return;
      const old = incoming.get(this.handoffId);
      if (!old) return;
      if (parsed) {
        this.arrive(surface, old);
        if (this.started) return;
      }
      this.resize?.disconnect();
      this.resize = new ResizeObserver(() => this.arrive(surface, old));
      this.resize.observe(this);
    }

    private arrive(surface: HTMLSpanElement, old: HandoffMeasurement) {
      if (
        !this.isConnected ||
        this.started ||
        incoming.get(this.handoffId) !== old
      )
        return;
      const destination = this.getBoundingClientRect();
      if (!destination.width || !destination.height) return;
      this.resize?.disconnect();
      this.started = true;
      delete this.dataset.handoffPending;
      const nested = !!this.querySelector("[data-handoff-element]");
      const computed = getComputedStyle(this);
      this.settledStyles = this.readStyles();
      const useRelativePosition = computed.position === "static";
      const content =
        surface.shadowRoot ?? surface.attachShadow({ mode: "open" });
      for (const property of [
        "display",
        "align-items",
        "justify-content",
        "justify-items",
        "padding",
        "border-top",
        "border-right",
        "border-bottom",
        "border-left",
        "border-radius",
        "color",
      ]) {
        surface.style.setProperty(
          property,
          computed.getPropertyValue(property),
        );
      }
      if (!nested) {
        surface.style.background = computed.background;
        surface.style.boxShadow = computed.boxShadow;
        surface.style.outline = computed.outline;
        surface.style.textDecoration = computed.textDecoration;
        surface.style.opacity = computed.opacity;
      }

      let label = surface;
      const liveLabel = this.label;
      const knownArtwork =
        old.artwork &&
        Array.from(surface.children).some(
          (child) => child.slot === old.artwork,
        );
      const artwork = knownArtwork
        ? old.artwork
        : !liveLabel && old.text === undefined
          ? this.dataset.handoffArtwork
          : undefined;
      if (artwork) {
        const slot = document.createElement("slot");
        slot.name = artwork;
        content.append(slot);
      } else if (liveLabel) {
        label = document.createElement("span");
        const computedLabel = getComputedStyle(liveLabel);
        for (const key of codec.styles) {
          if (isLabelStyle(key)) {
            const property = codec.properties[key];
            label.style.setProperty(
              property,
              computedLabel.getPropertyValue(property),
            );
          }
        }
        label.textContent = old.text ?? liveLabel.textContent;
        content.append(label);
      } else if (old.text !== undefined) {
        content.textContent = old.text;
      } else if (!nested) {
        for (const child of this.childNodes) {
          if (child !== surface) content.append(child.cloneNode(true));
        }
      }
      applyStyles(surface, label, old.styles);
      if (
        this.hasAttribute("data-handoff-box") &&
        !old.axis &&
        !old.box &&
        old.styles.color &&
        !old.styles.backgroundColor
      ) {
        surface.style.backgroundColor = old.styles.color;
      }

      const { bounds } = old;
      const left = -this.clientLeft;
      const top = -this.clientTop;
      Object.assign(surface.style, {
        height: bounds ? `${bounds.height}px` : `${destination.height}px`,
        left: `${left + (bounds ? bounds.x - scrollX - destination.left : 0)}px`,
        top: `${top + (bounds ? bounds.y - scrollY - destination.top : 0)}px`,
        width: bounds ? `${bounds.width}px` : `${destination.width}px`,
      });
      if (useRelativePosition) this.dataset.handoffRelative = "";
      this.dataset.handoffPhase = nested ? "box" : "old";
      surface.hidden = false;
      runArrival(
        this,
        () => {
          if (bounds) {
            const captured = surface.getBoundingClientRect();
            this.style.setProperty(
              "--handoff-capture-offset",
              `${bounds.x - scrollX - captured.left}px ${bounds.y - scrollY - captured.top}px`,
            );
          }
          if (nested) {
            const target = this.getBoundingClientRect();
            Object.assign(surface.style, {
              height: `${target.height}px`,
              left: `${left}px`,
              top: `${top}px`,
              width: `${target.width}px`,
            });
          } else {
            hideCapturedElement(surface);
            this.dataset.handoffPhase = "new";
            this.settledStyles = undefined;
          }
        },
        () => {
          surface.hidden = true;
          content.replaceChildren();
          surface.removeAttribute("style");
          this.style.removeProperty("--handoff-capture-offset");
          delete this.dataset.handoffPhase;
          delete this.dataset.handoffRelative;
          this.settledStyles = undefined;
        },
      );
    }

    private readStyles() {
      const styles: HandoffMeasurement["styles"] = {};
      const fields = this.dataset.handoffTransferStyles?.split(" ");
      if (!fields?.length) return styles;
      const computed = getComputedStyle(this);
      const label = this.label;
      const labelStyle = label ? getComputedStyle(label) : computed;
      for (const key of codec.styles) {
        if (!fields.includes(key) || (key === "labelColor" && !label)) continue;
        const style = isLabelStyle(key) ? labelStyle : computed;
        const value = style.getPropertyValue(codec.properties[key]).trim();
        if (value) styles[key] = value;
      }
      return styles;
    }
  }

  function clearArrival() {
    for (const cancel of cancelTransitions) cancel();
    incoming.clear();
    scrollTarget = undefined;
    for (const element of document.querySelectorAll("[data-handoff-element]")) {
      if (element instanceof HandoffElement) element.disconnectedCallback();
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

          const candidates = new Map<HandoffElement, HandoffMeasurement>();
          for (const element of document.querySelectorAll(
            "[data-handoff-element]",
          )) {
            if (!(element instanceof HandoffElement)) continue;
            const measurement = element.measure();
            if (!measurement) continue;
            candidates.set(element, measurement);
          }
          const clicked = this.querySelector<HandoffElement>(
            "[data-handoff-element]",
          );
          const entries = new Map<string, HandoffMeasurement>();
          for (const [element, measurement] of candidates) {
            const boundsOnly =
              !measurement.artwork &&
              element.dataset.handoffTransferBounds === "true" &&
              element.dataset.handoffTransferText === "false" &&
              !element.dataset.handoffTransferStyles;
            if (
              !boundsOnly &&
              Array.from(
                element.querySelectorAll<HandoffElement>(
                  "[data-handoff-element]",
                ),
              ).some((child) => candidates.has(child))
            )
              continue;
            if (
              element !== clicked &&
              clicked?.handoffId === element.handoffId &&
              candidates.has(clicked)
            )
              continue;
            entries.set(element.handoffId, measurement);
          }
          const destination = new URL(this.href);
          if (entries.size) {
            let id = destination.hash.slice(1);
            try {
              id = decodeURIComponent(id);
            } catch {}
            destination.hash = codec.write(
              entries,
              id ? { id, x: scrollX, y: scrollY } : undefined,
            );
          }
          event.preventDefault();
          takeFragment();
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
    for (const [id, old] of incoming) {
      const { bounds, text } = old;
      if (liveIds.has(id) || !bounds || (!old.box && !text?.trim())) continue;

      const preview = new HandoffElement();
      preview.dataset.handoffFadeId = id;
      preview.inert = true;
      preview.setAttribute("aria-hidden", "true");
      Object.assign(preview.style, {
        height: `${bounds.height}px`,
        left: `${bounds.x}px`,
        top: `${bounds.y}px`,
        width: `${bounds.width}px`,
      });
      const frame = document.createElement("span");
      const label = document.createElement("span");
      if (old.box) frame.dataset.handoffBox = "";
      label.textContent = text ?? "";
      frame.append(label);
      applyStyles(frame, label, old.styles);
      preview.append(frame);
      document.body.append(preview);
      previews.set(id, preview);
      runArrival(
        preview,
        () => hideCapturedElement(frame),
        () => {
          preview.remove();
          previews.delete(id);
        },
      );
    }
  }

  window.addEventListener("pagehide", clearArrival);
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  window.addEventListener("pageshow", (event) => {
    if (
      (!event.persisted && navigation?.type !== "back_forward") ||
      reducedMotion.matches
    )
      return;
    const body = document.body as HTMLElement &
      Pick<HandoffElement, "startViewTransition">;
    if (typeof body.startViewTransition === "function")
      runArrival(body)?.types.add("handoff-restore");
  });
  function finishParsing() {
    if (
      document.readyState === "loading" &&
      (!waitFor || !document.getElementById(waitFor))
    )
      return;
    window.removeEventListener("pagereveal", finishParsing);
    document.removeEventListener("readystatechange", finishParsing);
    waitingForMarkup = false;
    if (scrollTarget) {
      const target = document.getElementById(scrollTarget.id);
      target?.scrollIntoView({ behavior: "instant", block: "start" });
      if (target) {
        const deltaX = scrollX - scrollTarget.x;
        const deltaY = scrollY - scrollTarget.y;
        for (const { bounds } of incoming.values()) {
          if (bounds) {
            bounds.x += deltaX;
            bounds.y += deltaY;
          }
        }
      }
      scrollTarget = undefined;
    }
    for (const surface of document.querySelectorAll<HTMLSpanElement>(
      "[data-handoff-surface]",
    )) {
      const host = surface.parentElement;
      if (host instanceof HandoffElement) host.observeSurface(surface, true);
    }
    if (
      !reducedMotion.matches &&
      typeof HandoffElement.prototype.startViewTransition === "function"
    )
      fadeMissingElements();
  }
  if (scrollTarget || incoming.size) {
    if (document.readyState === "loading") {
      if (waitingForMarkup)
        window.addEventListener("pagereveal", finishParsing);
      document.addEventListener("readystatechange", finishParsing);
    } else finishParsing();
  }
}
export type initializeHandoff = typeof initializeHandoff;
