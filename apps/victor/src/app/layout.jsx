import HandoffHead from "logo/handoff";
import { Geist_Pixel } from "next/font/google";
import "./globals.css";

const geistPixel = Geist_Pixel({
  adjustFontFallback: false,
  axes: ["ELSH"],
  fallback: ["ui-monospace", "monospace"],
  subsets: ["latin"],
  variable: "--font-geist-pixel",
});

export const metadata = {
  title: "Victor — The Signal Book",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html
      className={`${geistPixel.variable} group scroll-pbs-24 bg-black text-white`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <HandoffHead />
      </head>
      <body className="min-h-dvh bg-black font-sans antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
