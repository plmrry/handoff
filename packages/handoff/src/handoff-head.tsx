import { createDocumentHandoff } from "./document-handoff";
import HandoffHeadClient from "./handoff-head-client";
import type { HandoffCodec, HandoffStyle } from "./handoff-types";
import initializeHandoff from "./initialize-handoff";
import "./view-transitions.css";

const initialize = initializeHandoff.toString();
const createArrival = createDocumentHandoff.toString();

export default function HandoffHead<
  Properties extends Record<HandoffStyle, string>,
>(props: {
  codec: {
    createHandoffFragmentCodec: (properties: Properties) => HandoffCodec;
    handoffStyleProperties: Properties;
  };
  waitFor?: string;
}) {
  const { createHandoffFragmentCodec, handoffStyleProperties } = props.codec;
  const codec = `(${createHandoffFragmentCodec.toString()})(${JSON.stringify(handoffStyleProperties)})`;
  const initializeHandoffScript = `(${initialize})(${codec}, (${createArrival}));`;
  return (
    <HandoffHeadClient
      source={initializeHandoffScript}
      waitFor={props.waitFor}
    />
  );
}
export type HandoffHead = typeof HandoffHead;
