export default function initializeHandoff() {
  const prefix = "#__::handoff::";

  type Participant = {
    axis?: "block" | "inline";
    bounds: Pick<DOMRect, "bottom" | "left" | "right" | "top">;
    styles: Partial<CSSStyleDeclaration>;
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
    const elements = new Map<string, Participant>();
    for (const entry of location.hash.slice(prefix.length).split("|")) {
      const [id, value] = entry.split("=");
      try {
        const decoded = decodeURIComponent(value);
        const coordinates = decoded.split(",");
        if (!decoded.startsWith("{") && coordinates.length !== 4) continue;
        const payload = JSON.parse(decoded);
        const axis = payload.axis;
        const bounds = payload.bounds;
        const styles = payload.styles ?? {};
        const text =
          typeof payload.text === "string" ? payload.text : undefined;
        elements.set(id, {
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
  const newElements = new Map<string, HandoffElement>();

  class HandoffElement extends HTMLSpanElement {
    get axis() {
      const axis = this.dataset.handoffAxis;
      return axis === "block" || axis === "inline" ? axis : undefined;
    }

    get handoffId() {
      return this.dataset.handoffId ?? this.id;
    }

    async arriveNew() {
      const old = oldElements.get(this.handoffId);
      if (!old?.bounds || (old.axis && old.axis !== this.axis)) return;
      const destination = this.getBoundingClientRect();
      if (!destination.width || !destination.height) return;
      const destinationStyle = this.getAttribute("style");
      const { bounds } = old;
      const translate = `${bounds.left - destination.left}px ${bounds.top - destination.top}px`;
      const scale = `${(bounds.right - bounds.left) / destination.width} ${(bounds.bottom - bounds.top) / destination.height}`;
      const label = document.createElement("span");
      const restore = () => {
        label.remove();
        this.removeAttribute("data-handoff-capture");
        if (destinationStyle === null) this.removeAttribute("style");
        else this.setAttribute("style", destinationStyle);
      };
      const setGeometry = () => {
        this.style.setProperty("--handoff-translate", translate);
        this.style.setProperty("--handoff-scale", scale);
      };
      try {
        if (old.text && Object.keys(old.styles).length) {
          const computed = getComputedStyle(this);
          label.textContent = this.textContent?.trim() ?? "";
          label.setAttribute("aria-hidden", "true");
          label.setAttribute("data-handoff-capture-label", "");
          Object.assign(label.style, { color: computed.color }, old.styles);
          if (computed.position === "static") this.style.position = "relative";
          this.setAttribute("data-handoff-capture", "");
          this.append(label);
        }
        setGeometry();
        const transition = this.startViewTransition(() => {
          restore();
          setGeometry();
        });
        await Promise.allSettled([transition.ready, transition.finished]);
      } finally {
        restore();
      }
    }

    connectedCallback() {
      const id = this.handoffId;
      if (!id) return;
      newElements.set(id, this);
      void this.arriveNew();
    }
    disconnectedCallback() {
      const id = this.handoffId;
      if (newElements.get(id) === this) newElements.delete(id);
    }
    measure(): Participant | undefined {
      if (!this.handoffId || this.dataset.handoffTransferBounds === "false")
        return;
      const bounds = this.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      /**
       * Pick the styles from `getComputedStyle` based on the fields
       * specified in `data-handoff-transfer-styles`.
       */
      const computed = getComputedStyle(this);
      const fields = this.dataset.handoffTransferStyles?.match(/\S+/g) ?? [];
      const styles = Object.fromEntries(
        fields.flatMap((field) => {
          const value = computed[field as keyof CSSStyleDeclaration];
          return typeof value === "string" ? [[field, value]] : [];
        }),
      );
      /**
       * If requested, get the text.
       */
      const text =
        this.dataset.handoffTransferText === "false"
          ? undefined
          : this.textContent?.trim() || undefined;
      return {
        axis: this.axis,
        bounds,
        styles,
        text,
      };
    }
  }

  customElements.define("handoff-element", HandoffElement, { extends: "span" });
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
          for (const [idRaw, element] of newElements) {
            const participant = element.measure();
            if (!participant) continue;
            const id = encodeURIComponent(idRaw.toWellFormed());
            const measurement = encodeURIComponent(JSON.stringify(participant));
            entries.push(`${id}=${measurement}`);
          }
          const destination = new URL(this.href);
          if (entries.length) destination.hash = prefix + entries.join("|");
          event.preventDefault();
          const current = new URL(location.href);
          current.hash = "";
          history.replaceState(history.state, "", current);
          location.assign(destination.href);
        });
      }
    },
    { extends: "a" },
  );
}
export type initializeHandoff = typeof initializeHandoff;
