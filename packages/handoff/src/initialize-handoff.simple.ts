type Bounds = Pick<DOMRect, "top" | "left" | "bottom" | "right">;

export default function initializeHandoff() {
  const prefix = "#__::handoff::";
  const selector = "[data-handoff-element][data-handoff-id]";

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-handoff-link]")
        : null;
    if (
      !link ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    )
      return;

    const entries: string[] = [];
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      if (element.dataset.handoffTransferBounds === "false") continue;
      const { top, left, bottom, right, width, height } =
        element.getBoundingClientRect();
      if (!width || !height) continue;
      const id = encodeURIComponent(element.dataset.handoffId!.toWellFormed());
      entries.push(
        id +
          "=" +
          encodeURIComponent(
            JSON.stringify({ bounds: { top, left, bottom, right } }),
          ),
      );
    }

    event.preventDefault();
    const destination = new URL(link.href);
    if (entries.length) destination.hash = prefix + entries.join("|");
    if (location.hash.startsWith(prefix)) {
      const current = new URL(location.href);
      current.hash = "";
      history.replaceState(history.state, "", current);
    }
    location.assign(destination.href);
  });

  if (
    !location.hash.startsWith(prefix) ||
    !("startViewTransition" in HTMLElement.prototype)
  )
    return;
  const incoming = new Map<string, Bounds>();
  for (const entry of location.hash.slice(prefix.length).split("|")) {
    const [id, value] = entry.split("=");
    try {
      const { bounds } = JSON.parse(decodeURIComponent(value));
      if (
        bounds &&
        [bounds.top, bounds.left, bounds.bottom, bounds.right].every(
          Number.isFinite,
        ) &&
        bounds.right > bounds.left &&
        bounds.bottom > bounds.top
      ) {
        incoming.set(decodeURIComponent(id), bounds);
      }
    } catch {
      continue;
    }
  }
  if (!incoming.size) return;

  const started = new WeakSet<HTMLElement>();
  function transition(scope: HTMLElement) {
    if (
      started.has(scope) ||
      !("startViewTransition" in scope) ||
      typeof scope.startViewTransition !== "function"
    )
      return;
    started.add(scope);
    const originals = new Map<HTMLElement, string | null>();
    let restored = false;
    function restore() {
      if (restored) return;
      restored = true;
      for (const [element, style] of originals) {
        if (style === null) element.removeAttribute("style");
        else element.setAttribute("style", style);
      }
    }

    scope.setAttribute("data-handoff-running", "");
    for (const element of scope.querySelectorAll<HTMLElement>(selector)) {
      if (element.closest("[data-handoff-scope]") !== scope) continue;
      originals.set(element, element.getAttribute("style"));
      const bounds = incoming.get(element.dataset.handoffId!);
      if (!bounds) {
        element.style.visibility = "hidden";
        continue;
      }
      element.setAttribute("data-handoff-snapshot", "");
      if (getComputedStyle(element).display === "inline")
        element.style.display = "inline-block";
      element.style.boxSizing = "border-box";
      element.style.width = bounds.right - bounds.left + "px";
      element.style.height = bounds.bottom - bounds.top + "px";
    }
    for (const element of originals.keys()) {
      const bounds = incoming.get(element.dataset.handoffId!);
      if (!bounds) continue;
      const box = element.getBoundingClientRect();
      element.style.translate = `${bounds.left - box.left}px ${bounds.top - box.top}px`;
    }
    function cleanup() {
      restore();
      scope.removeAttribute("data-handoff-running");
      for (const element of originals.keys())
        element.removeAttribute("data-handoff-snapshot");
    }
    try {
      const active: ViewTransition = scope.startViewTransition(() => {
        restore();
        for (const element of originals.keys())
          element.setAttribute("data-handoff-snapshot", "");
      });
      void active.ready.catch(() => {});
      void active.finished.then(cleanup, cleanup);
    } catch {
      cleanup();
    }
  }

  customElements.define(
    "handoff-ready",
    class extends HTMLSpanElement {
      connectedCallback() {
        const scope = this.previousElementSibling;
        if (
          scope instanceof HTMLElement &&
          scope.hasAttribute("data-handoff-scope")
        )
          transition(scope);
      }
    },
    { extends: "span" },
  );
}
export type initializeHandoff = typeof initializeHandoff;
