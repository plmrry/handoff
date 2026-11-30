import "@package/handoff/styles.css";
import { HANDOFF_HASH_PREFIX } from "./constants";
import initializeHandoff from "./handoff";

const reportNativeTransition = `
  let nativeTransitionStatus = 'Event unavailable';
  addEventListener('pagereveal', (event) => {
    nativeTransitionStatus = event.viewTransition ? 'Yes' : 'No';
    document.querySelector('native-transition-status')?.update();
  });
  customElements.define('native-transition-status', class extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.update();
    }
    update() {
      this.shadowRoot.textContent = nativeTransitionStatus;
    }
  });
`;

const handoffScript = `window.handoff = (${initializeHandoff.toString()})(${JSON.stringify(HANDOFF_HASH_PREFIX)});`;

export default function HandoffHead() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: reportNativeTransition + handoffScript,
      }}
    />
  );
}
export type HandoffHead = typeof HandoffHead;
