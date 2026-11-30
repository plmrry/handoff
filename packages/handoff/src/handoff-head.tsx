import HandoffBootstrap from "./handoff-bootstrap";
import initializeHandoff from "./initialize-handoff";
import "./view-transitions.css";

const initializeHandoffScript = `(${initializeHandoff.toString()})();`;

export default function HandoffHead() {
  return <HandoffBootstrap source={initializeHandoffScript} />;
}
export type HandoffHead = typeof HandoffHead;
