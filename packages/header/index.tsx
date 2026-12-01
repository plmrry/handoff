import fs from "node:fs";
import path from "node:path";
import { Markdown } from "@comark/react";
import HandoffLink from "@packages/handoff/handoff-link";
import type React from "react";
import HandoffHelpDialog from "./handoff-help-dialog";

export function DemoFrame(props: { children: React.ReactNode }) {
  const readme = fs.readFileSync(
    path.resolve(process.cwd(), "../../README.md"),
    "utf8",
  );

  return (
    <>
      <HandoffHelpDialog
        readme={
          <Markdown
            className="text-sm leading-relaxed text-white/85 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-2 [&_blockquote[as=note]]:before:mb-1 [&_blockquote[as=note]]:before:block [&_blockquote[as=note]]:before:font-semibold [&_blockquote[as=note]]:before:text-sky-300 [&_blockquote[as=note]]:before:content-['Note'] [&_blockquote[as]]:my-4 [&_blockquote[as]]:border-s-2 [&_blockquote[as]]:border-sky-400/60 [&_blockquote[as]]:bg-sky-400/10 [&_blockquote[as]]:px-3 [&_blockquote[as]]:py-2 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:break-all [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_li]:mb-2 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:mb-3"
            value={readme}
          />
        }
      >
        <HandoffLink
          className="flex flex-col items-center justify-center gap-1 text-center font-[system-ui] font-bold text-white"
          href={
            process.env.VERCEL_ENV === "production"
              ? "https://handoff.garden/"
              : "https://handoff.localhost/"
          }
        >
          <div className="text-2xl leading-none">𓂩HANDOFF𓂩</div>
          <div className="text-sm leading-none">
            cross-domain view transitions
          </div>
        </HandoffLink>
      </HandoffHelpDialog>
      <div data-handoff-page>{props.children}</div>
    </>
  );
}
export type DemoFrame = typeof DemoFrame;

export default function Header(props: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <header className={props.className}>{props.children}</header>;
}
export type Header = typeof Header;
