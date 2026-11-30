import Link from "next/link";
import Header from "../header";

export const metadata = {
  title: "Uniform guide · Hexagon transitions",
};

export default function Guide() {
  return (
    <>
      <Header guide />
      <main className="mx-auto max-w-362 px-6 pbs-14 pbe-20 sm:pbs-24">
        <h1 className="max-w-5xl text-[clamp(3.75rem,9vw,9.5rem)] leading-[0.88] font-extrabold tracking-[-0.075em]">
          Lorem Ipsum
        </h1>
        <p className="mbs-10 max-w-xl text-xl leading-snug text-white/80">
          Uniform’s guide centers the header at a maximum width of 1448 pixels.
          On a wider screen, the shared logo moves right when the browser
          animates the navigation.
        </p>
        <dl className="mbs-10 flex flex-wrap items-baseline justify-between gap-4 border-y border-white/35 py-4 sm:max-w-xl">
          <dt className="font-semibold">Native view transition</dt>
          <dd className="text-xl font-bold text-white">
            <native-transition-status id="native">
              Event unavailable
            </native-transition-status>
          </dd>
        </dl>
        <Link
          className="mbs-8 inline-block text-lg font-semibold underline underline-offset-4 hover:text-white/70"
          href="/"
          prefetch={true}
        >
          Return to Uniform
        </Link>
      </main>
    </>
  );
}
