import HandoffHead from "logo/handoff";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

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
      className={`${geistMono.variable} scroll-pbs-24 bg-black motion-safe:[view-transition-name:none]`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: reportNativeTransition }} />
        <HandoffHead />
        <style>
          {
            "@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } ::view-transition-group(vercel-triangle) { animation-duration: 320ms; } }"
          }
        </style>
      </head>
      <body className="min-h-dvh bg-black font-mono text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
