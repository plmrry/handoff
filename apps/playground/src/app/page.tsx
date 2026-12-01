import React from "react";
import { Box } from "./box";

export default function Home() {
  return (
    <main className="w-dvw min-h-dvh grid place-content-center place-items-center gap-y-8">
      <Box />
    </main>
  );
}
export type Home = typeof Home;
