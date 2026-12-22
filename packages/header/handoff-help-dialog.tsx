"use client";

import type React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, CircleQuestionMark, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { demoModes, useDemoMode } from "./use-demo-mode";
import "./demo-speed.css";

export default function HandoffHelpDialog(props: {
  children: React.ReactNode;
  readme: React.ReactNode;
}) {
  const mode = useDemoMode();
  const router = useRouter();

  return (
    <Dialog.Root>
      <div
        className="sticky inset-bs-0 z-30 flex min-h-14 w-full items-center gap-2 border-be border-white/25 bg-black px-4 sm:gap-4 lg:min-h-20"
        data-demo-speed={mode?.speed}
      >
        <span className="flex min-w-0 flex-col items-start justify-center gap-1 text-start font-[system-ui] font-bold text-white">
          <span className="text-base leading-none min-[24rem]:text-lg lg:text-2xl">
            𓂩HANDOFF𓂩
          </span>
          <span className="text-xs leading-none whitespace-nowrap text-white/70 lg:text-sm lg:text-white">
            cross-domain view transitions
          </span>
        </span>
        <Select.Root
          items={demoModes}
          onValueChange={(path) => {
            if (path !== null) router.push(path);
          }}
          value={mode?.value ?? null}
        >
          <div
            className="relative z-10 flex shrink-0 items-center gap-1.5 font-mono text-xs text-sky-300 data-[mode=Boxes]:text-amber-400 data-[mode=Heavy]:text-red-400 data-[mode=Snappy]:text-green-400 sm:gap-2 sm:text-sm"
            data-mode={mode?.label}
          >
            <Select.Label className="max-sm:sr-only">DEMO MODE:</Select.Label>
            <Select.Trigger className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md border border-white/30 bg-black px-2 font-mono hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <Select.Value />
              <Select.Icon>
                <ChevronDown aria-hidden="true" className="size-3.5" />
              </Select.Icon>
            </Select.Trigger>
          </div>
          <Select.Portal>
            <Select.Positioner
              align="end"
              alignItemWithTrigger={false}
              className="z-50"
              sideOffset={4}
            >
              <Select.Popup className="min-w-(--anchor-width) rounded-md border border-white/25 bg-black p-1 font-mono text-xs shadow-lg sm:text-sm">
                <Select.List>
                  {demoModes.map((mode) => (
                    <Select.Item
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sky-300 outline-none data-highlighted:bg-white/15 data-[mode=Boxes]:text-amber-400 data-[mode=Heavy]:text-red-400 data-[mode=Snappy]:text-green-400"
                      data-mode={mode.label}
                      key={mode.value}
                      value={mode.value}
                    >
                      <Select.ItemText>{mode.label}</Select.ItemText>
                      <Select.ItemIndicator>
                        <Check aria-hidden="true" className="size-3.5" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
        <Dialog.Trigger
          aria-label="About Handoff"
          className="ms-auto shrink-0 cursor-pointer text-fuchsia-400 before:absolute before:inset-0 hover:text-fuchsia-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <CircleQuestionMark
            aria-hidden="true"
            className="size-5 rounded-full shadow-[0_0_10px] shadow-fuchsia-400/30 motion-safe:animate-pulse lg:size-8"
          />
        </Dialog.Trigger>
      </div>
      {props.children}
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-60 bg-black/70" />
        <Dialog.Popup className="fixed inset-0 z-61 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-xl border border-white/20 bg-neutral-950 font-sans text-white shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-be border-white/15 px-5 py-3 sm:px-7">
            <Dialog.Title className="text-lg font-semibold">
              What is This?
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-10 shrink-0 place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto overscroll-contain p-5 sm:px-7">
            {props.readme}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export type HandoffHelpDialog = typeof HandoffHelpDialog;
