import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "handoff-debug-probe": React.ComponentProps<"span">;
    }
  }
}
