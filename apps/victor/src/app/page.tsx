import { redirect } from "next/navigation";

export default function Home() {
  redirect("/snappy");
}
export type Home = typeof Home;
