import HandoffElement from "@packages/handoff/handoff-element";
import Logo from "@packages/logo";

const variants = {
  handoff: (
    <span
      aria-hidden="true"
      className="block font-[system-ui] text-3xl leading-none"
    >
      𓂩
    </span>
  ),
  hexagon: <Logo />,
};

export default function HeaderLogo(props: { handoff?: boolean }) {
  return (
    <HandoffElement
      artwork={{ current: props.handoff ? "handoff" : "hexagon", variants }}
      axis="inline"
      className="inline-flex shrink-0 items-center"
      data-handoff-id="header-logo"
      transfer={{ artwork: true, bounds: true }}
    />
  );
}
export type HeaderLogo = typeof HeaderLogo;
