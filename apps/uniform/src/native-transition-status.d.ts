import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "native-transition-status": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}
