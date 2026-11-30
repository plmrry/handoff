"use client";

import React from "react";

export function Box() {
  React.useEffect(() => {
    console.log("Box component mounted");
  }, []);
  const [clicked, setClicked] = React.useState(false);
  return (
    <section
      className="grid place-items-center w-20 aspect-square cursor-pointer outline-2 outline-amber-500"
      onClick={(event: React.MouseEvent<HTMLElement>) => {
        event.target.startViewTransition(() => {
          setClicked(true);
        });
      }}
    >
      <div
        className="bg-red-200 size-full data-clicked:translate-x-20"
        data-clicked={clicked ? true : undefined}
      />
    </section>
  );
}
export type Box = typeof Box;
