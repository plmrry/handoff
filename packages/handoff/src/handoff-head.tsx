import "@package/handoff/styles.css";
import Script from "next/script";
import Debug from "./debug";
import { handoffScript } from "./handoff";

export default function HandoffHead() {
  return (
    <>
      <Debug />
      <Script id="handoff" strategy="beforeInteractive">
        {handoffScript}
      </Script>
    </>
  );
}
export type HandoffHead = typeof HandoffHead;
