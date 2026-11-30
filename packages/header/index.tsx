import type React from "react";

export default function Header(props: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <header className={props.className}>{props.children}</header>;
}
export type Header = typeof Header;
