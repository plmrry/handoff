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

  type Measurement = {
    axis?: "block" | "inline";
    bounds: Pick<DOMRect, "bottom" | "left" | "right" | "top">;
    styles: Partial<
      Pick<CSSStyleDeclaration, (typeof transferableStyles)[number]>
    >;
    text?: string;
  };

  type Participant = HTMLSpanElement & {
    readonly axis: string | undefined;
    readonly handoffId: string;
    serialize(): string | undefined;
  };
  const registered = new Set<Participant>();

  function size(bounds: Measurement["bounds"]) {
    return {
      height: bounds.bottom - bounds.top + "px",
      width: bounds.right - bounds.left + "px",
    };
  }

  customElements.define(
    "handoff-element",
    class HandoffElement extends HTMLSpanElement {
      /**
       * Read the hash once, store as static property.
       */
      static incoming = this.readHash();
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
        const styles = new Map<Participant, null | string>();
        function restore() {
          for (const [element, style] of styles) {
            if (style === null) element.removeAttribute("style");
            else element.setAttribute("style", style);
          }
        }
        try {
          for (const element of registered) {
            if (!element.handoffId) continue;
            const source = this.incoming.get(element.handoffId);
            if (source?.axis && source.axis !== element.axis) continue;
            styles.set(element, element.getAttribute("style"));
            if (!source) {
              element.style.visibility = "hidden";
              continue;
            }
            const { bounds } = source;
            Object.assign(element.style, source.styles, size(bounds));
            element.style.viewTransitionName = "match-element";
            if (
              element.axis !== "block" &&
              getComputedStyle(element).display === "inline"
            )
              element.style.display = "inline-block";
            element.style.boxSizing = "border-box";
          }
          for (const element of styles.keys()) {
            const bounds = this.incoming.get(element.handoffId)?.bounds;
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

      /**
       * Reads the incoming handoff measurements.
       */
      static readHash() {
        const incoming = new Map<string, Measurement>();
        if (!location.hash.startsWith(prefix)) return incoming;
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
            incoming.set(id, {
              axis,
              bounds,
              styles,
              text,
            });
          } catch {
            continue;
          }
        }
        return incoming;
      }

      connectedCallback() {
        registered.add(this);
        HandoffElement.previews.get(this.handoffId)?.();
        if (!HandoffElement.incoming.size || !this.handoffId) return;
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
        registered.delete(this);
      }
      serialize() {
        const id = this.handoffId;
        if (!id || this.dataset.handoffTransferBounds === "false") return;
        const { bottom, height, left, right, top, width } =
          this.getBoundingClientRect();
        if (!width || !height) return;
        const computed = getComputedStyle(this);
        const fields = this.dataset.handoffTransferStyles?.split(" ");
        const styles = Object.fromEntries(
          transferableStyles
            .filter((key) => fields?.includes(key))
            .map((key) => [key, computed[key]]),
        );
        const measurement: Measurement = {
          axis: this.axis,
          bounds: { bottom, left, right, top },
          styles,
          text:
            this.dataset.handoffTransferText === "false"
              ? undefined
              : this.textContent?.trim() || undefined,
        };
        return (
          encodeURIComponent(id.toWellFormed()) +
          "=" +
          encodeURIComponent(JSON.stringify(measurement))
        );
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
          const entries = Array.from(registered, (element) =>
            element.serialize(),
          ).filter(Boolean);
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
