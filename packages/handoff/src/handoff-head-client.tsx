"use client";

import { useServerInsertedHTML } from "next/navigation";
import React from "react";

export default function HandoffHeadClient(props: {
  source: string;
  waitFor?: string;
}) {
  const inserted = React.useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return (
      <script data-handoff-wait-for={props.waitFor} id="handoff">
        {props.source}
      </script>
    );
  });
  return null;
}
export type HandoffHeadClient = typeof HandoffHeadClient;
