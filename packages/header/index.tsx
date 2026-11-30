import type React from "react";

export default function Header(props: {
  brand: React.ReactNode;
  children?: React.ReactNode;
  guide?: boolean;
  navigationClassName?: string;
  navigationLabel: string;
  rowClassName?: string;
  sites?: React.ReactNode;
}) {
  return (
    <>
      <header className="sticky inset-bs-0 z-20 border-be border-white/25 bg-black">
        <div
          className={
            props.rowClassName ?? "flex min-h-20 items-center gap-6 px-6"
          }
          data-guide={props.guide || undefined}
        >
          {props.brand}
          <nav
            aria-label={props.navigationLabel}
            className={
              props.navigationClassName ??
              "flex items-center gap-7 text-sm font-semibold"
            }
          >
            {props.children}
          </nav>
        </div>
      </header>
      {props.sites}
    </>
  );
}
export type Header = typeof Header;
