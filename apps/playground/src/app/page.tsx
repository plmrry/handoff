import { io } from "next/cache";
import { connection } from "next/server";
import React from "react";
import { Boxes } from "./box";
import { Header } from "./header";

export default async function Home() {
  await connection();
  return (
    <main className="grid min-h-dvh w-dvw place-content-center place-items-center gap-y-8">
      <Header />
      <React.Suspense name="Boxes">
        <Boxes />
      </React.Suspense>
    </main>
  );
}
export type Home = typeof Home;
