import { connection } from "next/server";
import React from "react";
import { Boxes } from "./boxes";
import { Header } from "./header";

export default async function Home({
  params,
}: {
  params?: PageProps<"/v2/page/[pageIndex]">["params"];
}) {
  await connection();

  return (
    <main className="grid min-h-dvh w-dvw place-content-center place-items-center gap-y-8">
      <Header />
      <React.Suspense name="Boxes">
        <Boxes params={params} />
      </React.Suspense>
    </main>
  );
}
export type Home = typeof Home;
