"use client";

import { useServerInsertedHTML } from "next/navigation";
import React from "react";

export default function HandoffBootstrap(props: { source: string }) {
  const inserted = React.useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script id="handoff">{props.source}</script>;
  });
  return null;
}
export type HandoffBootstrap = typeof HandoffBootstrap;
