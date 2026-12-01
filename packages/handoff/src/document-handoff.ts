export function createDocumentHandoff() {
  const entries: {
    cleanup?: () => void;
    name: string;
    newImage?: HTMLElement;
    oldImage?: HTMLElement;
    update?: () => void;
  }[] = [];
  const originalNames = new Map<
    HTMLElement,
    { priority: string; value: string }
  >();
  let closed = false;
  let transition: undefined | ViewTransition;

  function setName(image: HTMLElement, name: string) {
    const property = "view-transition-name";
    if (!originalNames.has(image)) {
      originalNames.set(image, {
        priority: image.style.getPropertyPriority(property),
        value: image.style.getPropertyValue(property),
      });
    }
    image.style.setProperty(property, name, "important");
  }

  function finish() {
    if (closed) return;
    closed = true;
    for (const [image, { priority, value }] of originalNames) {
      image.style.setProperty("view-transition-name", value, priority);
    }
    originalNames.clear();
    delete document.documentElement.dataset.handoffDocument;
    for (const entry of entries.splice(0)) {
      try {
        entry.cleanup?.();
      } catch (error) {
        reportError(error);
      }
    }
  }

  function add(
    host: HTMLElement,
    oldImage: HTMLElement | undefined,
    newImage: HTMLElement | undefined,
    update?: () => void,
    cleanup?: () => void,
  ) {
    if (closed || transition) {
      cleanup?.();
      return;
    }
    const id = host.dataset.handoffId ?? host.dataset.handoffFadeId ?? "";
    const name = `handoff-document-${entries.length + 1}-${CSS.escape(id)}`;
    entries.push({ cleanup, name, newImage, oldImage, update });
  }

  function start() {
    if (closed || transition || !entries.length) return;
    document.documentElement.dataset.handoffDocument = "";
    try {
      for (const { name, newImage, oldImage } of entries) {
        if (newImage && newImage !== oldImage) setName(newImage, "none");
        if (oldImage) setName(oldImage, name);
      }
      transition = document.startViewTransition(() => {
        for (const entry of entries) {
          const { name, newImage, oldImage } = entry;
          entry.update?.();
          if (oldImage && oldImage !== newImage) setName(oldImage, "none");
          if (newImage) setName(newImage, name);
        }
      });
      void transition.ready.catch(() => {});
      void transition.finished.then(finish, finish);
    } catch {
      finish();
    }
  }

  function cancel() {
    transition?.skipTransition();
    finish();
  }

  return { add, cancel, start };
}
export type createDocumentHandoff = typeof createDocumentHandoff;
