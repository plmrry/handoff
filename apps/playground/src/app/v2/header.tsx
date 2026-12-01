"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { boxLocations } from "./box-locations";
import { handoffTextProperties } from "./handoff-text-properties";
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

              const positions: string[] = [];
              for (const box of board.querySelectorAll<HTMLElement>(
                "[data-current-box][data-handoff-key]",
              )) {
                const handoffKey = box.dataset.handoffKey;
                if (!handoffKey) continue;
                const rect = box.getBoundingClientRect();
                const x = rect.left + window.scrollX;
                const y = rect.top + window.scrollY;
                positions.push(
                  `pixels:${handoffKey}:bounds:${x},${y},${rect.width},${rect.height}`,
                );

                const transferProperties = box.dataset.transferProperties;
                if (!transferProperties) continue;

                const computedStyle = window.getComputedStyle(box);
                const label = box.querySelector("[data-handoff-label]");
                const labelStyle = label
                  ? window.getComputedStyle(label)
                  : undefined;
                for (const property of transferProperties.split(" ")) {
                  const cssProperty = property.startsWith("--")
                    ? property
                    : property
                        .replace(
                          /[A-Z]/g,
                          (letter) => `-${letter.toLowerCase()}`,
                        )
                        .replace(/^ms-/, "-ms-");
                  const style = Object.hasOwn(handoffTextProperties, property)
                    ? (labelStyle ?? computedStyle)
                    : computedStyle;
                  const value = style.getPropertyValue(cssProperty).trim();
                  if (value)
                    positions.push(
                      `${encodeURIComponent(property)}:${encodeURIComponent(value)}`,
                    );
                }
              }
              if (positions.length === 0) return;

              event.preventDefault();
              const destination = `${href}#xywh=${positions.join("&")}`;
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
