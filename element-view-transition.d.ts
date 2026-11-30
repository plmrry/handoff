export {};

declare global {
  interface Element {
    startViewTransition: Document["startViewTransition"];
  }
}
