export default function initializeHandoff() {
  const prefix = "#__::handoff::";
  const typography = [
    "fontFamily",
    "fontSize",
    "fontStyle",
    "fontWeight",
    "letterSpacing",
    "lineHeight",
    "textTransform",
  ] as const;
  type Measurement = {
    bounds: Pick<DOMRect, "top" | "left" | "right" | "bottom">;
    text?: string;
    styles: Partial<Pick<CSSStyleDeclaration, (typeof typography)[number]>>;
  };
  type Participant = HTMLSpanElement & {
    readonly handoffId: string;
    readonly scope: HTMLElement;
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
      width: bounds.right - bounds.left + "px",
      height: bounds.bottom - bounds.top + "px",
    };
  }

  customElements.define(
    "handoff-element",
    class HandoffElement extends HTMLSpanElement {
      static scopes = new WeakSet<HTMLElement>();
      static previews = new Map<string, () => void>();
      static previewsStarted = false;
      static incoming = HandoffElement.readHash();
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
              for (const key of typography)
                if (typeof payload[key] === "string")
                  styles[key] = payload[key];
              incoming.set(decodeURIComponent(id), {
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

      get handoffId() {
        return this.dataset.handoffId ?? this.id;
      }

      get scope() {
        return (
          this.parentElement?.closest<HTMLElement>("[data-handoff-scope]") ??
          document.body
        );
      }

      serialize() {
        const id = this.handoffId;
        if (!id || this.dataset.handoffTransferBounds === "false") return;
        const { top, left, right, bottom, width, height } =
          this.getBoundingClientRect();
        if (!width || !height) return;
        const computed = getComputedStyle(this);
        const fields = this.dataset.handoffTransferStyles?.split(" ");
        const styles = Object.fromEntries(
          typography
            .filter((key) => fields?.includes(key))
            .map((key) => [key, computed[key]]),
        );
        const value = JSON.stringify({
          ...styles,
          text:
            this.dataset.handoffTransferText === "false"
              ? undefined
              : this.textContent?.trim() || undefined,
          bounds: { top, left, right, bottom },
        });
        return (
          encodeURIComponent(id.toWellFormed()) +
          "=" +
          encodeURIComponent(value)
        );
      }

      connectedCallback() {
        registered.add(this);
        HandoffElement.previews.get(this.handoffId)?.();
        if (!HandoffElement.incoming.size || !this.handoffId) return;
        const scope = this.scope;
        if (HandoffElement.scopes.has(scope)) return;
        HandoffElement.scopes.add(scope);
        const prepare = () => {
          if (document.readyState === "loading" && scope.isConnected) {
            let tail: Node = document.documentElement;
            while (tail.lastChild) tail = tail.lastChild;
            if (scope.contains(tail)) {
              requestAnimationFrame(prepare);
              return;
            }
          }
          const elements = Array.from(registered).filter(
            (element) => element.scope === scope && element.handoffId,
          );
          if (elements.length) void HandoffElement.arrive(scope, elements);
          else HandoffElement.scopes.delete(scope);
        };
        requestAnimationFrame(prepare);
      }

      disconnectedCallback() {
        registered.delete(this);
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
      static async arrive(scope: HTMLElement, elements: Participant[]) {
        if (!supportsTransition(scope)) return;
        this.fadeOutgoing();
        const styles = new Map<Participant, string | null>();
        const scopeName = scope.style.viewTransitionName;
        scope.style.viewTransitionName = "none";
        function restore() {
          for (const [element, style] of styles) {
            if (style === null) element.removeAttribute("style");
            else element.setAttribute("style", style);
          }
        }
        try {
          for (const element of elements) {
            styles.set(element, element.getAttribute("style"));
            const source = this.incoming.get(element.handoffId);
            if (!source) {
              element.style.visibility = "hidden";
              continue;
            }
            const { bounds } = source;
            Object.assign(element.style, source.styles, size(bounds));
            element.style.viewTransitionName = "match-element";
            if (getComputedStyle(element).display === "inline")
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
