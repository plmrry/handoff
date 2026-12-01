"use client";

import { Dialog } from "@base-ui/react/dialog";
import { CircleQuestionMark, X } from "lucide-react";
import type React from "react";

export default function HandoffHelpDialog(props: {
  children: React.ReactNode;
  projectLink: React.ReactNode;
  readme: React.ReactNode;
}) {
  return (
    <Dialog.Root>
      <div className="sticky inset-bs-0 z-30 flex h-20 justify-center gap-2 border-be border-white/25 bg-black px-2 text-white sm:px-4">
        <Dialog.Trigger
          aria-label="About Handoff"
          className="grid size-11 cursor-pointer place-items-center self-center rounded-md text-fuchsia-400 hover:bg-fuchsia-400/10 hover:text-fuchsia-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <CircleQuestionMark
            aria-hidden="true"
            className="size-8 rounded-full shadow-[0_0_10px] shadow-fuchsia-400/30 motion-safe:animate-pulse"
          />
        </Dialog.Trigger>
        {props.projectLink}
        <Dialog.Trigger
          aria-label="About Handoff"
          className="grid size-11 cursor-pointer place-items-center self-center rounded-md text-fuchsia-400 hover:bg-fuchsia-400/10 hover:text-fuchsia-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <CircleQuestionMark
            aria-hidden="true"
            className="size-8 rounded-full shadow-[0_0_10px] shadow-fuchsia-400/30 motion-safe:animate-pulse"
          />
        </Dialog.Trigger>
      </div>
      {props.children}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/70" />
        <Dialog.Popup className="fixed inset-0 z-[61] m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-xl border border-white/20 bg-neutral-950 font-sans text-white shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-be border-white/15 px-5 py-3 sm:px-7">
            <Dialog.Title className="text-lg font-semibold">
              About Handoff
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
            {props.readme}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export type HandoffHelpDialog = typeof HandoffHelpDialog;
