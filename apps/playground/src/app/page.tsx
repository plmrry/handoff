import React from "react";
import { Box } from "./box";

export default function Home() {
  return (
    <main className="w-dvw min-h-dvh grid place-items-center">
      <Box />
    </main>
  );
}
export type Home = typeof Home;
