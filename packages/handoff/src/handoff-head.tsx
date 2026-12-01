import { createDocumentHandoff } from "./document-handoff";
import HandoffBootstrap from "./handoff-bootstrap";
import {
  createHandoffFragmentCodec,
  handoffStyleProperties,
} from "./handoff-fragment";
import initializeHandoff from "./initialize-handoff";
import "./view-transitions.css";

const codec = `(${createHandoffFragmentCodec.toString()})(${JSON.stringify(handoffStyleProperties)})`;
const initializeHandoffScript = `(${initializeHandoff.toString()})(${codec}, (${createDocumentHandoff.toString()}));`;

export default function HandoffHead(props: { waitFor?: string }) {
  return (
    <HandoffBootstrap
      source={initializeHandoffScript}
      waitFor={props.waitFor}
    />
  );
}
export type HandoffHead = typeof HandoffHead;
