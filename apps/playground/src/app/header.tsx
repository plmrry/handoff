import Link from "next/link";

export function Header() {
  return (
    <header className="fixed inset-x-0 inset-bs-10 z-10 flex flex-wrap items-center justify-center gap-4 bg-background p-4">
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href={`/`}
      >
        Reset
      </Link>
      {[
        [
          [43, 18],
          [23, 75],
        ],
        [
          [43, 39],
          [32, 3],
          [39, 64],
        ],
        [[28, 10]],
        [
          [86, 16],
          [99, 68],
          [52, 24],
          [61, 27],
          [77, 55],
        ],
      ].map((coords: [number, number][]) => {
        const pixelStrings = coords
          .reduce((acc, [x, y]) => {
            acc.push(`percent:${x},${y},${80},${80}`);
            return acc;
          }, [] as string[])
          .join("&");
        return (
          <Link
            className="cursor-pointer font-mono text-center rounded px-4 py-2 ring ring-amber-500"
            href={`/?boxes#xywh=${pixelStrings}`}
            key={pixelStrings}
          >
            {coords.map(([x, y]) => (
              <div key={`${x}-${y}`}>
                {x}, {y}
              </div>
            ))}
          </Link>
        );
      })}
    </header>
  );
}
export type Header = typeof Header;
