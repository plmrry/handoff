import { fontsClassName } from "@packages/fonts";
import HandoffHead from "@packages/handoff/handoff-head";
import { sites } from "@packages/sites-nav";
import type React from "react";
import "./globals.css";

export const metadata = {
  title: "Whiskey",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      className={`${fontsClassName} scroll-pbs-20 bg-black scheme-dark`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-black font-sans text-white antialiased selection:bg-white selection:text-black [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-white">
        <HandoffHead urls={sites.map((site) => site.href)} />
        {props.children}
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
