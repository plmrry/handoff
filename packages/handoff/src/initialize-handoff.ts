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
    static previews = new Map<string, () => void>();
    static scheduled = false;
    get axis() {
      const axis = this.dataset.handoffAxis;
      return axis === "block" || axis === "inline" ? axis : undefined;
    }

    get handoffId() {
      return this.dataset.handoffId ?? this.id;
    }

    static async arrive() {
      // const scope = document.body;
      // const styles = new Map<HandoffElement, null | string>();
      // function restore() {
      //   for (const [element, style] of styles) {
      //     if (style === null) element.removeAttribute("style");
      //     else element.setAttribute("style", style);
      //   }
      // }
      // try {
      //   for (const [id, element] of newElements) {
      //     const source = oldElements.get(id);
      //     if (source?.axis && source.axis !== element.axis) continue;
      //     styles.set(element, element.getAttribute("style"));
      //     if (!source) {
      //       element.style.visibility = "hidden";
      //       continue;
      //     }
      //     const { bounds } = source;
      //     Object.assign(element.style, source.styles, {
      //       height: bounds.bottom - bounds.top + "px",
      //       width: bounds.right - bounds.left + "px",
      //     });
      //     element.style.viewTransitionName = "match-element";
      //     if (
      //       element.axis !== "block" &&
      //       getComputedStyle(element).display === "inline"
      //     )
      //       element.style.display = "inline-block";
      //     element.style.boxSizing = "border-box";
      //   }
      //   for (const element of styles.keys()) {
      //     const bounds = oldElements.get(element.handoffId)?.bounds;
      //     if (!bounds) continue;
      //     const box = element.getBoundingClientRect();
      //     element.style.translate = `${bounds.left - box.left}px ${bounds.top - box.top}px`;
      //   }
      //   const transition = scope.startViewTransition(() => {
      //     restore();
      //     for (const element of styles.keys())
      //       element.style.viewTransitionName = "match-element";
      //   });
      //   await Promise.allSettled([transition.ready, transition.finished]);
      // } catch {
      //   return;
      // } finally {
      //   restore();
      // }
    }

    async arriveNew() {
      const destinationStyle = this.getAttribute("style") ?? "";
      const old = oldElements.get(this.handoffId);
      if (!old) return;
      const bounds = old.bounds;
      Object.assign(this.style, old.styles, {
        height: bounds.bottom - bounds.top + "px",
        width: bounds.right - bounds.left + "px",
      });
      this.style.viewTransitionName = "handoff";
      if (this.axis !== "block" && getComputedStyle(this).display === "inline")
        this.style.display = "inline-block";
      this.style.boxSizing = "border-box";
      const box = this.getBoundingClientRect();
      this.style.translate = `${bounds.left - box.left}px ${bounds.top - box.top}px`;
      const transition = this.startViewTransition(() => {
        this.setAttribute("style", destinationStyle);
      });
      await Promise.allSettled([transition.ready, transition.finished]);
      // const transition = scope.startViewTransition(() => {
      //   restore();
      //   for (const element of styles.keys())
      //     element.style.viewTransitionName = "match-element";
      // });
      // await Promise.allSettled([transition.ready, transition.finished]);
    }

    connectedCallback() {
      const id = this.handoffId;
      if (!id) return;
      newElements.set(id, this);
      // HandoffElement.previews.get(id)?.();
      // if (!oldElements.size) return;
      // if (HandoffElement.scheduled) return;
      // HandoffElement.scheduled = true;
      const root = document.documentElement;
      // root.setAttribute("data-handoff-pending", "");
      // const prepare = () => {
      // root.removeAttribute("data-handoff-pending");
      // void HandoffElement.arrive();
      void this.arriveNew();
      // };
      // window.addEventListener("pagereveal", prepare, {
      //   once: true,
      // });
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
