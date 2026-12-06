"use client";

import type { HandoffMeasurement } from "@packages/handoff-hash-codec";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { boxHashCodec, handoffTextProperties } from "./box-hash-codec";
import { boxLocations } from "./box-locations";
import { prepareBoxHash } from "./use-box-hash";

const pageLabels = ["One", "Two", "Three", "Four", "Five"];

export function Header() {
  const router = useRouter();

  return (
    <header className="fixed inset-x-0 inset-bs-10 z-10 grid grid-flow-col items-start justify-center gap-4 bg-transparent p-4 text-xs">
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href="/v2"
      >
        Reset
      </Link>
      {Object.keys(boxLocations).map((pageIndex) => {
        const href = `/v2/page/${pageIndex}?boxes=${pageIndex}`;
        return (
          <Link
            className="cursor-pointer rounded px-4 py-2 text-center font-mono ring ring-amber-500"
            href={href}
            key={pageIndex}
            onNavigate={(event) => {
              const board =
                document.querySelector<HTMLElement>("[data-box-board]");
              if (!board) return;

              const measurements = new Map<string, HandoffMeasurement>();
              for (const box of board.querySelectorAll<HTMLElement>(
                "[data-current-box][data-handoff-key]",
              )) {
                const handoffKey = box.dataset.handoffKey;
                if (!handoffKey) continue;
                const rect = box.getBoundingClientRect();
                const x = rect.left + window.scrollX;
                const y = rect.top + window.scrollY;
                const styles: HandoffMeasurement["styles"] = {};
                measurements.set(handoffKey, {
                  bounds: { height: rect.height, width: rect.width, x, y },
                  styles,
                });

                const transferProperties = box.dataset.transferProperties;
                if (!transferProperties) continue;

                const computedStyle = window.getComputedStyle(box);
                const label = box.querySelector("[data-handoff-label]");
                const labelStyle = label
                  ? window.getComputedStyle(label)
                  : undefined;
                const selected = transferProperties.split(" ");
                for (const property of boxHashCodec.styles) {
                  if (!selected.includes(property)) continue;
                  const style = Object.hasOwn(handoffTextProperties, property)
                    ? (labelStyle ?? computedStyle)
                    : computedStyle;
                  const value = style
                    .getPropertyValue(boxHashCodec.properties[property])
                    .trim();
                  if (value) styles[property] = value;
                }
              }
              const hash = boxHashCodec.write(measurements);
              if (!hash) return;

              event.preventDefault();
              const destination = href + hash;
              prepareBoxHash(destination);
              router.push(destination);
            }}
          >
            {pageLabels[Number(pageIndex) - 1]}
          </Link>
        );
      })}
    </header>
  );
}
export type Header = typeof Header;
