import Link from "next/link";

// [ 6, 71 ],  [ 71, 27 ], [ 27, 91 ], [ 91, 71 ], [ 71, 22 ],
// [ 22, 59 ], [ 59, 12 ], [ 12, 30 ], [ 30, 43 ], [ 43, 22 ],
// [ 22, 33 ], [ 33, 53 ], [ 53, 54 ], [ 54, 92 ], [ 92, 31 ],
// [ 31, 87 ], [ 87, 4 ],  [ 4, 51 ],  [ 51, 89 ], [ 89, 55 ],
// [ 55, 34 ], [ 34, 43 ], [ 43, 2 ],  [ 2, 99 ],  [ 95, 14 ],
// [ 14, 24 ], [ 24, 72 ], [ 72, 12 ], [ 12, 58 ], [ 58, 23 ],
// [ 23, 41 ], [ 41, 13 ], [ 13, 84 ], [ 84, 94 ], [ 94, 74 ],
// [ 74, 1 ],  [ 1, 91 ],  [ 91, 90 ], [ 90, 64 ], [ 64, 32 ],
// [ 32, 45 ], [ 45, 58 ], [ 58, 89 ], [ 89, 79 ], [ 79, 27 ],
// [ 27, 86 ], [ 86, 50 ], [ 50, 51 ], [ 51, 6 ],  [ 6, 71 ],
// [ 71, 27 ], [ 27, 91 ], [ 91, 71 ], [ 71, 22 ], [ 22, 59 ],
// [ 59, 12 ], [ 12, 30 ], [ 30, 43 ], [ 43, 22 ], [ 22, 33 ],
// [ 33, 53 ], [ 53, 54 ], [ 54, 92 ], [ 92, 31 ], [ 31, 87 ],
// [ 87, 4 ],  [ 4, 51 ],  [ 51, 89 ], [ 89, 55 ], [ 55, 34 ],
// [ 34, 43 ], [ 43, 2 ],  [ 2, 99 ],  [ 95, 14 ], [ 14, 24 ],

export function Header() {
  return (
    <header className="fixed inset-x-0 inset-bs-10 z-10 grid grid-flow-col items-start justify-center gap-4 bg-transparent p-4 text-xs">
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href="/v1"
      >
        Reset
      </Link>
      {[
        [
          [91, 33],
          [100, 12],
          [58, 76],
          [62, 74],
          [9, 8],
          [43, 22],
          [22, 33],
        ],
        [
          [43, 18],
          [23, 75],
        ],
        [
          [43, 39],
          [32, 3],
          [39, 64],
        ],
        [
          [86, 16],
          [99, 68],
          [52, 24],
          [4, 51],
          [61, 27],
          [77, 55],
        ],
        [
          [86, 16],
          [99, 68],
          [52, 24],
          [61, 27],
          [77, 55],
          [24, 72],
          [72, 12],
          [12, 58],
          [58, 23],
        ],
      ].map((coords: [number, number][], index: number) => {
        const pixelStrings = coords
          .reduce((acc, [x, y]) => {
            acc.push(`percent:${x},${y},${80},${80}`);
            return acc;
          }, [] as string[])
          .join("&");
        return (
          <Link
            className="cursor-pointer rounded px-4 py-2 text-center font-mono ring ring-amber-500"
            href={`/v1?boxes#xywh=${pixelStrings}`}
            key={`${pixelStrings}-${index}`}
          >
            {coords.map(([x, y], index) => (
              <div key={`${index}-${x}-${y}`}>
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
