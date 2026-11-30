import { fontVariables } from "@packages/fonts/victor";
import HandoffHead from "@packages/handoff/handoff-head";
import type React from "react";
import "./globals.css";

export const metadata = {
  title: "Victor",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      className={`${fontVariables} group scroll-pbs-24 bg-black text-white`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-black font-sans antialiased selection:bg-white selection:text-black">
        <HandoffHead />
        {props.children}
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
