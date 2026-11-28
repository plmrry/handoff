import "@fontsource-variable/archivo";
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
      className="scroll-pt-24 bg-black motion-safe:[view-transition-name:none]"
      lang="en"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: reportNativeTransition }} />
        <style>
          {
            "@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } ::view-transition-group(vercel-triangle) { animation-duration: 320ms; } }"
          }
        </style>
      </head>
      <body className="min-h-dvh bg-black font-['Archivo_Variable',Arial,sans-serif] text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
