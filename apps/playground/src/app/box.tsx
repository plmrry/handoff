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
      onClick={(_event: React.MouseEvent<HTMLElement>) => {
        setClicked(true);
      }}
    >
      <div className="bg-red-200 size-full" data-clicked={clicked} />
    </section>
  );
}
export type Box = typeof Box;
