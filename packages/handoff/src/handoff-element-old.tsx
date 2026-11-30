import React from "react";

export default function HandoffElementOld(props: {
  "data-handoff-id": string;
}) {
  return React.createElement("handoff-element-old", {
    "data-handoff-element-old": "",
    "data-handoff-id": props["data-handoff-id"],
    suppressHydrationWarning: true,
  });
}
export type HandoffElementOld = typeof HandoffElementOld;
