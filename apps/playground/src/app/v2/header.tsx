import Link from "next/link";
import { boxLocations } from "./box-locations";

const pageLabels = ["One", "Two", "Three", "Four", "Five"];

export function Header() {
  return (
    <header className="fixed inset-x-0 inset-bs-10 z-10 grid grid-flow-col items-start justify-center gap-4 bg-transparent p-4 text-xs">
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href="/v2"
      >
        Reset
      </Link>
      {Object.entries(boxLocations).map(([pageIndex, coords]) => {
        const pixelStrings = coords
          .reduce((acc, [x, y]) => {
            acc.push(`percent:${x},${y},${80},${80}`);
            return acc;
          }, [] as string[])
          .join("&");
        return (
          <Link
            className="cursor-pointer rounded px-4 py-2 text-center font-mono ring ring-amber-500"
            href={`/v2?boxes=${pageIndex}#xywh=${pixelStrings}`}
            key={pageIndex}
          >
            {pageLabels[Number(pageIndex) - 1]}
          </Link>
        );
      })}
    </header>
  );
}
export type Header = typeof Header;
