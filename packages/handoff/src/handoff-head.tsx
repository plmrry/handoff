import "@package/handoff/styles.css";
import Script from "next/script";
import { handoffScript } from "./handoff";

export default function HandoffHead() {
  return (
    <Script id="handoff" strategy="beforeInteractive">
      {handoffScript}
    </Script>
  );
}
export type HandoffHead = typeof HandoffHead;
