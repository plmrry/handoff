import {
  createHandoffFragmentCodec,
  handoffStyleProperties,
} from "@packages/handoff-hash-codec";

export const boxHashCodec = createHandoffFragmentCodec(
  handoffStyleProperties,
  "#xywh=",
);

export const handoffTextProperties = {
  fontFamily: "font-family",
  fontSize: "font-size",
  fontStyle: "font-style",
  fontWeight: "font-weight",
  letterSpacing: "letter-spacing",
  lineHeight: "line-height",
  textDecorationColor: "text-decoration-color",
  textDecorationLine: "text-decoration-line",
  textDecorationStyle: "text-decoration-style",
  textTransform: "text-transform",
} satisfies Record<string, string>;
