import type React from "react";
import type { Metadata } from "next";
import { fontsClassName } from "@packages/fonts";
import * as handoffHashCodec from "@packages/handoff-hash-codec";
import HandoffHead from "@packages/handoff/handoff-head";
import { DemoFrame } from "@packages/header";
import sites from "@packages/sites";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "./header";
import "./globals.css";

export const metadata: Metadata = {
  description:
    "One of four separate domains in the Handoff demo of cross-domain view transitions.",
  metadataBase: new URL(sites[3].href),
  title: "Whiskey",
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      className={`${fontsClassName} scroll-pbs-32 bg-black scheme-dark lg:scroll-pbs-40`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-black font-sans text-white antialiased selection:bg-white selection:text-black [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-white">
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
