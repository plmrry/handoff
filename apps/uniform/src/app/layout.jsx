import { fontVariables } from "@package/fonts";
import HandoffHead from "@package/handoff";
import "./globals.css";

export const metadata = {
  title: "Uniform · Hexagon transitions",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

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

export default function RootLayout({ children }) {
  return (
    <html
      className={`${fontVariables} scroll-pbs-24 bg-black [view-transition-name:none]`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: reportNativeTransition }} />
        <HandoffHead />
        <style>
          {
            "@view-transition { navigation: auto; } ::view-transition-group(header-logo) { animation-duration: 320ms; }"
          }
        </style>
      </head>
      <body className="min-h-dvh bg-black font-sans text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
