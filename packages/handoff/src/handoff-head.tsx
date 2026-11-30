import Script from "next/script";
import initializeHandoff from "./initialize-handoff";
import "./view-transitions.css";

const initializeHandoffScript = `(${initializeHandoff.toString()})();`;

export default function HandoffHead() {
  return (
    <>
      <Script id="handoff" strategy="beforeInteractive">
        {initializeHandoffScript}
      </Script>
    </>
  );
}
export type HandoffHead = typeof HandoffHead;
