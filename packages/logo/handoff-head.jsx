import initializeHandoff from "./handoff.js";

const handoffScript = `(${initializeHandoff.toString()})();`;

export default function HandoffHead() {
  return (
    <>
      <style>
        {`[data-handoff-pending] [data-transition-key] { visibility: hidden; }
          [data-handoff-fade-pending] [data-handoff-fade-in] { opacity: 0; }`}
      </style>
      <script dangerouslySetInnerHTML={{ __html: handoffScript }} />
    </>
  );
}
