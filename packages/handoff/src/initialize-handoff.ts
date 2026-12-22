import type { createDocumentHandoff } from "./document-handoff";
import type {
  HandoffCodec,
  HandoffMeasurement,
  HandoffStyle,
} from "./handoff-types";

export default function initializeHandoff(
  codec: HandoffCodec,
  createDocumentArrival: typeof createDocumentHandoff,
) {
  if (customElements.get("handoff-element")) return;

  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  const fragment = navigation?.type === "back_forward" ? "" : location.hash;
  const incoming = codec.read(fragment);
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
  const previews = new Map<string, HTMLElement>();
  const cancelTransitions = new Set<() => void>();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const hasScopedTransitions =
    "startViewTransition" in Element.prototype &&
    typeof Element.prototype.startViewTransition === "function";
  const documentHandoff =
    incoming.size &&
    !reducedMotion.matches &&
    typeof document.startViewTransition === "function"
      ? createDocumentArrival()
      : undefined;
  let documentArrivalStarted = false;
  const placements: (() => void)[] = [];
  // The old frame is captured as a still image, so a font that arrives after
  // the capture never appears in it. Start fetching the source page's fonts now.
  if (documentHandoff) void loadSourceFonts();

  function loadSourceFonts() {
    const fonts = new Map<string, string>();
    for (const { styles, text } of incoming.values()) {
      // A local() fallback that isn't installed would reject the whole load.
      const family = styles.fontFamily?.match(/^(?:"[^"]*"|[^,]+)/)?.[0];
      if (!text?.trim() || !family) continue;
      const font = `${styles.fontStyle ?? "normal"} ${styles.fontWeight ?? "400"} 16px ${family}`;
      fonts.set(font, (fonts.get(font) ?? "") + text);
    }
    return Promise.allSettled(
      Array.from(fonts, ([font, text]) => document.fonts.load(font, text)),
    );
  }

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

  function animateParticipant(
    host: HandoffElement,
    oldImage: HTMLElement | undefined,
    newImage: HTMLElement | undefined,
    update: () => void,
    cleanup: () => void,
  ) {
    if (documentHandoff)
      documentHandoff.add(host, oldImage, newImage, update, cleanup);
    else runArrival(host, update, cleanup);
  }

  function hideCapturedElement(element: HTMLElement) {
    element.style.visibility = "hidden";
    element.style.viewTransitionName = "none";
  }

  function clipSourceImage(
    image: HTMLElement,
    clip: NonNullable<HandoffMeasurement["clipX"]>,
  ) {
    image.style.clipPath = `inset(0 ${clip.right}px 0 ${clip.left}px)`;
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

  class HandoffElement extends HTMLElement {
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
        (!hasScopedTransitions && !documentHandoff) ||
        documentArrivalStarted ||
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
      let clipX: HandoffMeasurement["clipX"];
      if (this.dataset.handoffTransferBounds !== "false") {
        const rect = this.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const container = this.closest<HTMLElement>("[data-handoff-clip-x]");
        if (container && getComputedStyle(container).overflowX !== "visible") {
          const start =
            container.getBoundingClientRect().left + container.clientLeft;
          const left = Math.max(0, start - rect.left);
          const right = Math.max(
            0,
            rect.right - (start + container.clientWidth),
          );
          if (left + right >= rect.width) return;
          if (left || right) clipX = { left, right };
        }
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
        clipX,
        styles,
        text,
      };
    }

    observeSurface(surface: HTMLElement, parsed = false) {
      if (this.started || waitingForMarkup) return;
      if (documentHandoff) {
        if (documentArrivalStarted) this.disconnectedCallback();
        if (!parsed || documentArrivalStarted) return;
      }
      if (this.hasAttribute("data-handoff-enter")) {
        this.started = true;
        const reveal = () => {
          delete this.dataset.handoffEnter;
        };
        animateParticipant(this, undefined, this, reveal, reveal);
        return;
      }
      if (!this.hasAttribute("data-handoff-pending")) return;
      const old = incoming.get(this.handoffId);
      if (!old) return;
      if (parsed) {
        this.arrive(surface, old);
        if (this.started) return;
        if (documentHandoff) {
          this.disconnectedCallback();
          return;
        }
      }
      this.resize?.disconnect();
      this.resize = new ResizeObserver(() => this.arrive(surface, old));
      this.resize.observe(this);
    }

    private arrive(surface: HTMLElement, old: HandoffMeasurement) {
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
      if (old.clipX) clipSourceImage(surface, old.clipX);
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
      const place = () => {
        const current = this.getBoundingClientRect();
        Object.assign(surface.style, {
          height: `${bounds?.height ?? current.height}px`,
          left: `${left + (bounds ? bounds.x - scrollX - current.left : 0)}px`,
          top: `${top + (bounds ? bounds.y - scrollY - current.top : 0)}px`,
          width: `${bounds?.width ?? current.width}px`,
        });
      };
      place();
      placements.push(place);
      if (useRelativePosition) this.dataset.handoffRelative = "";
      this.dataset.handoffPhase = nested ? "box" : "old";
      surface.hidden = false;
      animateParticipant(
        this,
        surface,
        nested ? surface : this,
        () => {
          if (bounds && !documentHandoff) {
            const captured = surface.getBoundingClientRect();
            this.style.setProperty(
              "--handoff-capture-offset",
              `${bounds.x - scrollX - captured.left}px ${bounds.y - scrollY - captured.top}px`,
            );
          }
          if (nested) {
            if (old.clipX) surface.style.removeProperty("clip-path");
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
    placements.length = 0;
    documentHandoff?.cancel();
    for (const cancel of cancelTransitions) cancel();
    incoming.clear();
    scrollTarget = undefined;
    for (const element of document.querySelectorAll("[data-handoff-element]")) {
      if (element instanceof HandoffElement) element.disconnectedCallback();
    }
  }

  customElements.define("handoff-element", HandoffElement);
  customElements.define(
    "handoff-surface",
    class extends HTMLElement {
      connectedCallback() {
        const host = this.parentElement;
        if (host instanceof HandoffElement) host.observeSurface(this);
      }
    },
  );
  function getHandoffLink(event: MouseEvent) {
    const link = event
      .composedPath()
      .find(
        (node): node is HTMLAnchorElement =>
          node instanceof HTMLAnchorElement &&
          node.hasAttribute("data-handoff-link"),
      );
    if (
      !link ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    )
      return;
    return link;
  }

  function prepareDestination(link: HTMLAnchorElement) {
    const candidates = new Map<HandoffElement, HandoffMeasurement>();
    for (const element of document.querySelectorAll("[data-handoff-element]")) {
      if (!(element instanceof HandoffElement)) continue;
      const measurement = element.measure();
      if (!measurement) continue;
      candidates.set(element, measurement);
    }
    const clicked = link.querySelector<HandoffElement>(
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
          element.querySelectorAll<HandoffElement>("[data-handoff-element]"),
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
    if (!entries.size) return;
    const destination = new URL(link.href);
    let id = destination.hash.slice(1);
    if (codec.isHandoff(destination.hash)) {
      id = codec.readScrollTarget(destination.hash)?.id ?? "";
    } else {
      try {
        id = decodeURIComponent(id);
      } catch {}
    }
    destination.hash = codec.write(
      entries,
      id ? { id, x: scrollX, y: scrollY } : undefined,
    );
    return destination.href;
  }

  let hoveredLink: HTMLAnchorElement | undefined;
  let prepared:
    | {
        destination: string;
        href: string;
        x: number;
        y: number;
      }
    | undefined;
  const changes = new MutationObserver(discardPrepared);

  function discardPrepared() {
    if (!prepared) return;
    prepared = undefined;
    changes.disconnect();
  }

  let prefetchRules: HTMLScriptElement | undefined;

  // Chromium matches a prefetch against the whole URL, fragment included, so
  // the rule has to name the exact destination rather than the link's href.
  function prefetch(destination: string) {
    if (!HTMLScriptElement.supports?.("speculationrules")) return;
    prefetchRules?.remove();
    prefetchRules = document.createElement("script");
    prefetchRules.type = "speculationrules";
    prefetchRules.textContent = JSON.stringify({
      prefetch: [{ urls: [destination] }],
    });
    document.head.append(prefetchRules);
  }

  function leaveLink() {
    hoveredLink = undefined;
    discardPrepared();
  }

  function prepareHoveredLink() {
    const link = hoveredLink;
    const selector = "[data-handoff-element], [data-handoff-label]";
    if (
      !link?.isConnected ||
      prepared ||
      document.getAnimations().some((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return (
          target instanceof Element &&
          (target.matches(selector) || target.querySelector(selector))
        );
      })
    )
      return;
    const destination = prepareDestination(link);
    if (!destination) return;
    prefetch(destination);
    prepared = { destination, href: link.href, x: scrollX, y: scrollY };
    changes.observe(document, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
  }
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch" || event.buttons) return;
    const link = getHandoffLink(event);
    if (!link || link === hoveredLink) return;
    discardPrepared();
    hoveredLink = link;
    prepareHoveredLink();
  });
  // A touch has no hover, so the press gives the prefetch its head start.
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    const link = getHandoffLink(event);
    const destination = link && prepareDestination(link);
    if (destination) prefetch(destination);
  });
  document.addEventListener("pointerout", (event) => {
    if (
      hoveredLink &&
      !(
        event.relatedTarget instanceof Node &&
        hoveredLink.contains(event.relatedTarget)
      )
    )
      leaveLink();
  });
  window.addEventListener("pagehide", leaveLink);
  for (const type of [
    "scroll",
    "resize",
    "load",
    "transitionrun",
    "animationstart",
  ]) {
    window.addEventListener(type, discardPrepared, true);
  }
  for (const type of [
    "transitionend",
    "transitioncancel",
    "animationend",
    "animationcancel",
  ]) {
    window.addEventListener(type, prepareHoveredLink, true);
  }
  document.fonts.addEventListener("loadingdone", discardPrepared);

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = getHandoffLink(event);
    if (!link) return;
    const destination =
      hoveredLink === link &&
      prepared &&
      prepared.href === link.href &&
      prepared.x === scrollX &&
      prepared.y === scrollY &&
      !changes.takeRecords().length
        ? prepared.destination
        : prepareDestination(link);
    leaveLink();
    if (!destination) return;
    event.preventDefault();
    location.assign(destination);
  });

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
      if (old.clipX) {
        frame.style.width = `${bounds.width}px`;
        clipSourceImage(frame, old.clipX);
      }
      preview.append(frame);
      document.body.append(preview);
      previews.set(id, preview);
      animateParticipant(
        preview,
        frame,
        undefined,
        () => hideCapturedElement(frame),
        () => {
          preview.remove();
          previews.delete(id);
        },
      );
    }
  }

  window.addEventListener("pagehide", clearArrival);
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
    for (const surface of document.querySelectorAll<HTMLElement>(
      "[data-handoff-surface]",
    )) {
      const host = surface.parentElement;
      if (host instanceof HandoffElement) host.observeSurface(surface, true);
    }
    if (!reducedMotion.matches && (hasScopedTransitions || documentHandoff))
      fadeMissingElements();
    if (documentHandoff) {
      documentArrivalStarted = true;
      // The staged elements already show the old layout while the fonts load.
      // Ask again, since the first call can run before the stylesheet arrives.
      const timeout = new Promise((resolve) => {
        setTimeout(resolve, 300);
      });
      void Promise.race([loadSourceFonts(), timeout]).then(() => {
        // A destination font can load meanwhile and shift the live elements.
        for (const place of placements.splice(0)) place();
        documentHandoff.start();
      });
    }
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
