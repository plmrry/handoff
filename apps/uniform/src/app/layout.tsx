import { fontsClassName } from "@packages/fonts";
import * as handoffHashCodec from "@packages/handoff-hash-codec";
import HandoffHead from "@packages/handoff/handoff-head";
import { DemoFrame } from "@packages/header";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type React from "react";
import Header from "./header";
import "./globals.css";

export const metadata = {
  title: "Uniform",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      className={`${fontsClassName} scroll-pbs-32 bg-black [view-transition-name:none] lg:scroll-pbs-44`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-black font-sans text-white antialiased selection:bg-white selection:text-black">
        <HandoffHead codec={handoffHashCodec} waitFor="demo-page-ready" />
        <DemoFrame>
          <Header />
          {props.children}
        </DemoFrame>
        <SpeedInsights />
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
