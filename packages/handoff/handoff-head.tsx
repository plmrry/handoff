import React from "react";
import initializeHandoff from "./handoff";

const handoffScript = `(${initializeHandoff.toString()})();`;

const handoffStyles = `[data-handoff-pending] [data-transition-key] { visibility: hidden; }
[data-handoff-fade-pending] [data-handoff-fade-in] { opacity: 0; }
[data-handoff-transition]::view-transition-group(*) { animation-duration: 320ms; animation-timing-function: ease-in-out; }
[data-handoff-transition]::view-transition-old(*),
[data-handoff-transition]::view-transition-new(*) { animation-duration: 320ms; mix-blend-mode: normal; }
[data-handoff-transition="enter"]::view-transition-group(.handoff-fade),
[data-handoff-transition="enter"]::view-transition-old(.handoff-fade),
[data-handoff-transition="enter"]::view-transition-new(.handoff-fade) { animation-duration: 420ms; }
[data-handoff-transition="exit"]::view-transition-group(*),
[data-handoff-transition="exit"]::view-transition-old(*),
[data-handoff-transition="exit"]::view-transition-new(*) { animation-duration: 240ms; animation-timing-function: ease-out; }`;

export default function HandoffHead() {
  return (
    <>
      <style>{handoffStyles}</style>
      <script dangerouslySetInnerHTML={{ __html: handoffScript }} />
    </>
  );
}
export type HandoffHead = typeof HandoffHead;
