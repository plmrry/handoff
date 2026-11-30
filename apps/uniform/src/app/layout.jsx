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

export default function RootLayout({ children }) {
  return (
    <html
      className={`${fontVariables} scroll-pbs-24 bg-black [view-transition-name:none]`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <HandoffHead />
      </head>
      <body className="min-h-dvh bg-black font-sans text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
