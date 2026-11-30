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
  function supportsTransition(element: HTMLElement): element is HTMLElement & {
    startViewTransition(update: () => void): ViewTransition;
  } {
    return (
      "startViewTransition" in element &&
      typeof element.startViewTransition === "function"
    );
  }

  function size(bounds: Measurement["bounds"]) {
    return {
      height: bounds.bottom - bounds.top + "px",
      width: bounds.right - bounds.left + "px",
    };
  }

  customElements.define(
    "handoff-element",
    class HandoffElement extends HTMLSpanElement {
      static incoming = HandoffElement.readHash();
      static previews = new Map<string, () => void>();
      static previewsStarted = false;
      static scheduled = false;
      get axis() {
        return this.dataset.handoffAxis;
      }

      get handoffId() {
        return this.dataset.handoffId ?? this.id;
      }

      static async arrive() {
        const scope = document.body;
        if (!supportsTransition(scope)) return;
        this.fadeOutgoing();
        const styles = new Map<Participant, null | string>();
        const scopeName = scope.style.viewTransitionName;
        scope.style.viewTransitionName = "none";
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
          scope.style.viewTransitionName = scopeName;
        }
      }

      static fadeOutgoing() {
        if (this.previewsStarted) return;
        this.previewsStarted = true;
        const present = new Set(
          Array.from(registered, (element) => element.handoffId),
        );
        for (const [id, { bounds, styles, text }] of this.incoming) {
          if (present.has(id) || !text?.trim()) continue;
          const preview = document.createElement("span");
          if (!supportsTransition(preview)) return;
          const label = document.createElement("span");
          label.textContent = text;
          preview.append(label);
          preview.dataset.handoffFadeId = id;
          preview.setAttribute("aria-hidden", "true");
          preview.className =
            "pointer-events-none fixed z-30 flex items-center whitespace-nowrap";
          Object.assign(preview.style, styles, {
            left: bounds.left + "px",
            top: bounds.top + "px",
            ...size(bounds),
          });
          document.body.append(preview);
          try {
            const fade = preview.startViewTransition(() => {
              label.style.opacity = "0";
            });
            const remove = () => {
              preview.remove();
              this.previews.delete(id);
              window.removeEventListener("pagehide", cancel);
            };
            const cancel = () => {
              fade.skipTransition();
              remove();
            };
            this.previews.set(id, cancel);
            window.addEventListener("pagehide", cancel, { once: true });
            void fade.ready.catch(remove);
            void fade.finished.then(remove, remove);
          } catch {
            preview.remove();
          }
        }
      }

      static readHash() {
        const incoming = new Map<string, Measurement>();
        if (!location.hash.startsWith(prefix)) return incoming;
        for (const entry of location.hash.slice(prefix.length).split("|")) {
          const [id, value] = entry.split("=");
          try {
            const payload = JSON.parse(decodeURIComponent(value));
            const { bounds } = payload;
            if (
              id &&
              bounds &&
              [bounds.top, bounds.left, bounds.right, bounds.bottom].every(
                Number.isFinite,
              ) &&
              bounds.right > bounds.left &&
              bounds.bottom > bounds.top
            ) {
              const styles: Measurement["styles"] = {};
              for (const key of transferableStyles)
                if (typeof payload[key] === "string")
                  styles[key] = payload[key];
              incoming.set(decodeURIComponent(id), {
                axis: payload.axis,
                bounds,
                styles,
                text:
                  typeof payload.text === "string" ? payload.text : undefined,
              });
            }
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
        const prepare = () => {
          if (document.readyState === "loading") requestAnimationFrame(prepare);
          else void HandoffElement.arrive();
        };
        requestAnimationFrame(prepare);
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
        const value = JSON.stringify({
          ...styles,
          axis: this.axis,
          bounds: { bottom, left, right, top },
          text:
            this.dataset.handoffTransferText === "false"
              ? undefined
              : this.textContent?.trim() || undefined,
        });
        return (
          encodeURIComponent(id.toWellFormed()) +
          "=" +
          encodeURIComponent(value)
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
