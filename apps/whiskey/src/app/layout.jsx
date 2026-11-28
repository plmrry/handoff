import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "./globals.css";

export const metadata = {
  title: "Whiskey",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html className="scroll-pt-20 bg-black scheme-dark" lang="en">
      <body className="min-h-dvh bg-black font-['IBM_Plex_Mono',monospace] text-white antialiased selection:bg-white selection:text-black [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-white">
        {children}
      </body>
    </html>
  );
}
