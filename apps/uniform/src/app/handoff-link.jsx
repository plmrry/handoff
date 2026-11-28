'use client';

export default function HandoffLink({ href, children }) {
  function handleClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!window.matchMedia('(width > 1448px) and (prefers-reduced-motion: no-preference)').matches) return;
    event.preventDefault();
    window.location.assign(event.currentTarget.href + '#from-workflows');
  }

  return <a id="handoff" href={href} onClick={handleClick}>{children}</a>;
}
