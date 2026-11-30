import type React from "react";

export default function HandoffExit(props: { children: React.ReactNode }) {
  return (
    <div data-handoff-fade-out="" style={{ display: "contents" }}>
      {props.children}
    </div>
  );
}
export type HandoffExit = typeof HandoffExit;
