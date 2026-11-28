import "./globals.css";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";

export const metadata = {
  title: "Victor — The Signal Book",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

const initializeHandoff = `
  if (location.hash === '#from-workflows') {
    history.replaceState(history.state, '', location.pathname + location.search);
    const navigationEntry = performance.getEntriesByType('navigation')[0];
    const wideDesktop = matchMedia('(width > 1448px) and (prefers-reduced-motion: no-preference)');

    if (navigationEntry?.type === 'navigate' && wideDesktop.matches) {
      const root = document.documentElement;
      root.dataset.fromWorkflows = '';
      const clearHandoff = () => delete root.dataset.fromWorkflows;
      document.addEventListener('transitionend', (event) => {
        if (event.target.id === 'masthead-logo' && event.propertyName === 'translate') clearHandoff();
      });
      window.addEventListener('pagehide', clearHandoff, { once: true });
    }
  }
`;

export default function RootLayout({ children }) {
  return (
    <html
      className="group scroll-pt-24 bg-black text-white"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeHandoff }} />
      </head>
      <body className="min-h-dvh bg-black font-['Playfair_Display_Variable',Georgia,serif] antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
