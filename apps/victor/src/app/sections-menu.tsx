"use client";

export default function SectionsMenu() {
  return (
    <div>
      <button
        className="flex min-h-11 cursor-pointer items-center gap-2 tracking-[0.12em] uppercase underline-offset-4 hover:underline"
        popoverTarget="editorial-sections"
        type="button"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ≡
        </span>
        Sections
      </button>
      <div
        className="fixed inset-auto top-16 left-5 m-0 w-56 max-w-[calc(100vw-2.5rem)] border border-white/40 bg-black px-4 text-white sm:left-10 lg:left-16"
        id="editorial-sections"
        popover="auto"
      >
        <ul className="divide-y divide-white/25">
          {[
            ["Front page", "#edition"],
            ["Signal plate", "#signal"],
            ["Edition index", "#directory"],
          ].map(([label, href]) => (
            <li key={href}>
              <a
                className="block py-3 font-['Playfair_Display_Variable',Georgia,serif] text-xl leading-tight tracking-tight normal-case underline-offset-4 hover:underline focus-visible:underline"
                href={href}
                onClick={(event) =>
                  event.currentTarget
                    .closest<HTMLElement>("[popover]")
                    ?.hidePopover()
                }
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
