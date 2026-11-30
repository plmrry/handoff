import { fontVariables } from "@package/fonts";
import HandoffHead from "@package/handoff";
import "./globals.css";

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
      className={`${fontVariables} group scroll-pbs-24 bg-black text-white`}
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
