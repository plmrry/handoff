import HandoffElement from "./handoff-element";

const variants = {
  "whiskey-morse": (
    <span
      aria-label="W in Morse code, dot dash dash"
      className="flex h-2.5 gap-2 text-white sm:h-3"
      role="img"
    >
      <span className="w-2.5 rounded-full bg-current sm:w-3" />
      <span className="w-7.5 rounded-full bg-current sm:w-9" />
      <span className="w-7.5 rounded-full bg-current sm:w-9" />
    </span>
  ),
};

export default function HeroMessage(
  props:
    | { children: string; morse?: false }
    | { children?: never; morse: true },
) {
  return (
    <HandoffElement
      artwork={{ current: props.morse ? "whiskey-morse" : undefined, variants }}
      axis="block"
      data-handoff-id="hero-message"
      transferAll
    >
      {props.children}
    </HandoffElement>
  );
}
export type HeroMessage = typeof HeroMessage;
