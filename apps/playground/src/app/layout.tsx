import { SpeedInsights } from "@vercel/speed-insights/next";
import { Geist } from "next/font/google";
import "#/app/globals.css";
import type React from "react";

const geist = Geist({
  subsets: ["latin"],
});

export const metadata = {
  title: "Playground",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html className={geist.className} lang="en">
      <body className="bg-background text-foreground scheme-dark">
        {props.children}
        <SpeedInsights />
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
