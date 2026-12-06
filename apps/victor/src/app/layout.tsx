import { fontsClassName } from "@packages/fonts";
import HandoffHead from "@packages/handoff/handoff-head";
import { DemoFrame } from "@packages/header";
import { SpeedInsights } from "@vercel/speed-insights/next";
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
      className={`${fontsClassName} group scroll-pbs-44 bg-black text-white`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-black font-sans antialiased selection:bg-white selection:text-black">
        <HandoffHead waitFor="boxes-ready" />
        <DemoFrame>{props.children}</DemoFrame>
        <SpeedInsights />
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
