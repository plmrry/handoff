"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";

export function Box() {
  const runningRef = React.useRef(false);
  const viewTransitionRef = React.useRef(null);
  const searchParams = useSearchParams();
  const xSearch = searchParams.get("x");
  const ySearch = searchParams.get("y");

  const [x, setX] = React.useState(() => xSearch);
  const [y, setY] = React.useState(() => ySearch);

  React.useEffect(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    const viewTransition = document.startViewTransition(() => {
      setX(searchParams.get("x"));
      setY(searchParams.get("y"));
    });
    viewTransitionRef.current = viewTransition;
    void viewTransition.finished.finally(() => {
      runningRef.current = false;
    });
  }, [searchParams]);

  // shadow-lg/100 shadow-cyan-500
  // drop-shadow-lg/100 drop-shadow-indigo-500

  return (
    <>
      <div
        className="aspect-square size-20 rounded-2xl shadow-center-5 shadow-amber-500 animate-pulse translate-x-(--x) translate-y-(--y) grid place-items-center text-background [view-transition-name:box]"
        style={{ "--x": x, "--y": y }}
      ></div>
      <Link
        className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
        href={`/`}
      >
        Reset
      </Link>
      {[
        [100, -100],
        [-100, -200],
        [200, -350],
      ].map(([x, y]) => (
        <Link
          className="cursor-pointer rounded px-4 py-2 ring ring-amber-500"
          href={`/?${new URLSearchParams({ x: `${x}px`, y: `${y}px` })}`}
          key={`${x}-${y}`}
        >
          Move {x}px, {y}px
        </Link>
      ))}
    </>
  );
}
export type Box = typeof Box;
