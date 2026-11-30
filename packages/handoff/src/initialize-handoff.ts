export default function initializeHandoff() {
  const prefix = "#__::handoff::";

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
    bounds: Pick<DOMRect, "bottom" | "left" | "right" | "top">;
    styles: Partial<
      Pick<CSSStyleDeclaration, (typeof transferableStyles)[number]>
    >;
    text?: string;
  };

  const oldElements = new Map<string, Participant>();
  const newElements = new Map<string, Participant>();

  function getHandoffElements() {
    return document.querySelectorAll<HandoffElement>(
      'span[is="handoff-element"]',
    );
  }

  /**
   * Reads the incoming handoff measurements.
   *
   * The handoff URL fragment contains pipe-separated `id=value` entries
   * with URL-encoded JSON values. Entries that fail to parse are skipped.
   *
   * @returns A map of measurements keyed by the IDs in the fragment.
   */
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
      const text = typeof payload.text === "string" ? payload.text : undefined;
      oldElements.set(id, {
        axis,
        bounds,
        styles,
        text,
      });
    } catch {
      continue;
    }
  }

  class HandoffElement extends HTMLSpanElement {
    static previews = new Map<string, () => void>();
    static previewsStarted = false;
    static scheduled = false;
    get axis() {
      const axis = this.dataset.handoffAxis;
      return axis === "block" || axis === "inline" ? axis : undefined;
    }

    get handoffId() {
      return this.dataset.handoffId ?? this.id;
    }

    static async arrive() {
      const scope = document.body;
      const styles = new Map<HandoffElement, null | string>();
      function restore() {
        for (const [element, style] of styles) {
          if (style === null) element.removeAttribute("style");
          else element.setAttribute("style", style);
        }
      }
      try {
        for (const element of getHandoffElements()) {
          const id = element.handoffId;
          if (!id) continue;
          const source = oldElements.get(id);
          if (source?.axis && source.axis !== element.axis) continue;
          styles.set(element, element.getAttribute("style"));
          if (!source) {
            element.style.visibility = "hidden";
            continue;
          }
          const { bounds } = source;
          Object.assign(element.style, source.styles, {
            height: bounds.bottom - bounds.top + "px",
            width: bounds.right - bounds.left + "px",
          });
          element.style.viewTransitionName = "match-element";
          if (
            element.axis !== "block" &&
            getComputedStyle(element).display === "inline"
          )
            element.style.display = "inline-block";
          element.style.boxSizing = "border-box";
        }
        for (const element of styles.keys()) {
          const bounds = oldElements.get(element.handoffId)?.bounds;
          if (!bounds) continue;
          const box = element.getBoundingClientRect();
          element.style.translate = `${bounds.left - box.left}px ${bounds.top - box.top}px`;
        }
        const transition = scope.startViewTransition(() => {
          restore();
          for (const element of styles.keys())
            element.style.viewTransitionName = "match-element";
        });
        await Promise.allSettled([transition.ready, transition.finished]);
      } catch {
        return;
      } finally {
        restore();
      }
    }

    connectedCallback() {
      const id = this.handoffId;
      if (!id) return;
      const participant = this.measure();
      if (participant) newElements.set(id, participant);
      HandoffElement.previews.get(id)?.();
      if (!oldElements.size) return;
      if (HandoffElement.scheduled) return;
      HandoffElement.scheduled = true;
      const root = document.documentElement;
      root.setAttribute("data-handoff-pending", "");
      const prepare = () => {
        root.removeAttribute("data-handoff-pending");
        void HandoffElement.arrive();
      };
      if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", prepare, {
          once: true,
        });
      else queueMicrotask(prepare);
    }
    disconnectedCallback() {
      newElements.delete(this.handoffId);
    }
    measure(): Participant | undefined {
      if (!this.handoffId || this.dataset.handoffTransferBounds === "false")
        return;
      const bounds = this.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const computed = getComputedStyle(this);
      const fields = this.dataset.handoffTransferStyles?.split(" ");
      const styles: Partial<
        Pick<CSSStyleDeclaration, (typeof transferableStyles)[number]>
      > = {};
      for (const key of transferableStyles) {
        if (fields?.includes(key)) styles[key] = computed[key];
      }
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
          newElements.clear();
          for (const element of getHandoffElements()) {
            const participant = element.measure();
            if (participant) newElements.set(element.handoffId, participant);
          }
          const entries: string[] = [];
          for (const [idRaw, participant] of newElements) {
            const id = encodeURIComponent(idRaw.toWellFormed());
            const measurement = encodeURIComponent(JSON.stringify(participant));
            entries.push(`${id}=${measurement}`);
          }
          const destination = new URL(this.href);
          if (entries.length) destination.hash = prefix + entries.join("|");
          event.preventDefault();
          if (location.hash.startsWith(prefix)) {
            const current = new URL(location.href);
            current.hash = "";
            history.replaceState(history.state, "", current);
          }
          location.assign(destination.href);
        });
      }
    },
    { extends: "a" },
  );
}
export type initializeHandoff = typeof initializeHandoff;
