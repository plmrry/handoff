import Script from "next/script";
// import Debug from "./debug";
import "./handoff-styles.css";
import initializeHandoff from "./initialize-handoff";

const initializeHandoffScript = `(${initializeHandoff.toString()})();`;

export default function HandoffHead() {
  return (
    <>
      {/* <Debug /> */}
      <Script id="handoff" strategy="beforeInteractive">
        {initializeHandoffScript}
      </Script>
    </>
  );
}
export type HandoffHead = typeof HandoffHead;
