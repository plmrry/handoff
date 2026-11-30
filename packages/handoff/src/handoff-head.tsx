import Script from "next/script";
import HandoffBootstrap from "./handoff-bootstrap";
import initializeHandoff from "./initialize-handoff";
import "./view-transitions.css";

const initializeHandoffScript = `(${initializeHandoff.toString()})();`;

export default function HandoffHead(props: { urls: readonly string[] }) {
  return (
    <>
      <HandoffBootstrap source={initializeHandoffScript} />
      {props.urls.length > 0 ? (
        <Script id="handoff-speculation-rules" type="speculationrules">
          {JSON.stringify({
            prerender: [
              {
                eagerness: "immediate",
                where: {
                  and: [
                    { selector_matches: "a[data-handoff-link]" },
                    { href_matches: props.urls },
                  ],
                },
              },
            ],
          })}
        </Script>
      ) : null}
    </>
  );
}
export type HandoffHead = typeof HandoffHead;
