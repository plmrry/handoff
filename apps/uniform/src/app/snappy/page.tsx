import HandoffElement from "@packages/handoff/handoff-element";

export default function SnappyPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-6 py-12 leading-relaxed">
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-1">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-2">
        <p>
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum
          dolore eu fugiat nulla pariatur. Aliquam erat volutpat. Curabitur at
          augue sed nisi feugiat pellentesque ac eget elit.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-3">
        <p>
          Excepteur sint occaecat cupidatat non proident, sunt in culpa qui
          officia deserunt mollit anim id est laborum. Suspendisse potenti.
          Integer varius nunc eget augue rhoncus, nec venenatis lacus sagittis.
        </p>
      </HandoffElement>
    </main>
  );
}
export type SnappyPage = typeof SnappyPage;
