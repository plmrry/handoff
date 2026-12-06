import fs from "node:fs";
import path from "node:path";
import { Markdown } from "@comark/react";
import type React from "react";
import HandoffHelpDialog from "./handoff-help-dialog";
import { hintTextClassName } from "./hint-text";

export function DemoFrame(props: { children: React.ReactNode }) {
  const readme = fs.readFileSync(
    path.resolve(process.cwd(), "../../README.md"),
    "utf8",
  );

  return (
    <HandoffHelpDialog
      readme={
        <Markdown
          className="text-sm leading-relaxed text-white/85 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-2 [&_blockquote[as=note]]:before:mbe-1 [&_blockquote[as=note]]:before:block [&_blockquote[as=note]]:before:font-semibold [&_blockquote[as=note]]:before:text-sky-300 [&_blockquote[as=note]]:before:content-['Note'] [&_blockquote[as]]:my-4 [&_blockquote[as]]:border-s-2 [&_blockquote[as]]:border-sky-400/60 [&_blockquote[as]]:bg-sky-400/10 [&_blockquote[as]]:px-3 [&_blockquote[as]]:py-2 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:break-all [&_h1]:mbe-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h2]:mbs-6 [&_h2]:mbe-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_li]:mbe-2 [&_ol]:mbe-4 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:mbe-3"
          value={readme}
        />
      }
    >
      <div data-handoff-page>{props.children}</div>
      <span hidden id="demo-page-ready" />
    </HandoffHelpDialog>
  );
}
export type DemoFrame = typeof DemoFrame;

export function SiteNavHint(props: {
  element: React.ComponentType<{
    axis: "inline";
    children: React.ReactNode;
    "data-handoff-id": string;
    transferAll: boolean;
  }>;
}) {
  return (
    <span className={`self-center px-1.5 sm:col-start-6 ${hintTextClassName}`}>
      <props.element axis="inline" data-handoff-id="site-nav-hint" transferAll>
        ☜ Click These
      </props.element>
    </span>
  );
}
export type SiteNavHint = typeof SiteNavHint;

export default function Header(props: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <header className={props.className}>{props.children}</header>;
}
export type Header = typeof Header;
