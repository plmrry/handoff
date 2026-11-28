"use client";

export default function HandoffLink({ children, href }) {
  function handleClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (
      !window.matchMedia(
        "(width > 1448px) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    event.preventDefault();
    /** SENT HERE **/
    window.location.assign(event.currentTarget.href + "#from-workflows");
  }

  return (
    <a href={href} id="handoff" onClick={handleClick}>
      {children}
    </a>
  );
}
