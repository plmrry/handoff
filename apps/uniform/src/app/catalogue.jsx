import Link from "next/link";

const closeOnSelection = `
  document.getElementById('catalogue').addEventListener('click', (event) => {
    if (event.target.closest('a')) event.currentTarget.hidePopover();
  });
`;

export default function Catalogue() {
  return (
    <>
      <button
        className="flex min-h-10 cursor-pointer items-center gap-3 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
        popoverTarget="catalogue"
        type="button"
      >
        Catalogue
        <span
          aria-hidden="true"
          className="relative block h-3 w-4 border-y-2 border-current before:absolute before:inset-x-0 before:inset-bs-1/2 before:-translate-y-1/2 before:border-bs-2 before:border-current"
        />
      </button>
      <ul
        className="fixed inset-auto inset-bs-15 inset-e-6 m-0 min-w-52 border border-white/30 bg-neutral-950 p-2 text-base text-white supports-[right:anchor(right)]:inset-e-[anchor(right)] [&_a]:block [&_a]:px-3 [&_a]:py-2 [&_a:focus-visible]:underline [&_a:hover]:bg-white/10"
        id="catalogue"
        popover="auto"
      >
        <li>
          <Link href="/">Uniform signal</Link>
        </li>
        <li>
          <Link href="/#signal-index">Signal index</Link>
        </li>
        <li>
          <Link href="/guide">Transition guide</Link>
        </li>
      </ul>
      <script dangerouslySetInnerHTML={{ __html: closeOnSelection }} />
    </>
  );
}
