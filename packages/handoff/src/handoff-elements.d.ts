import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "handoff-element": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      "handoff-link": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & { href?: string },
        HTMLElement
      >;
    }
  }
}
