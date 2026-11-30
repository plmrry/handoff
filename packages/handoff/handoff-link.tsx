import Link from "next/link";
import React from "react";

export default function HandoffLink(props: {
  children: React.ReactNode;
  className?: string;
  viewTransitionName: string;
}) {
  return (
    <Link
      className={props.className}
      href="/"
      prefetch={true}
      style={{ viewTransitionName: props.viewTransitionName }}
    >
      {props.children}
    </Link>
  );
}
export type HandoffLink = typeof HandoffLink;
