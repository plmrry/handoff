import HandoffElement from "@packages/handoff/handoff-element";

export default function SnappyPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-6 py-12 leading-relaxed">
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-1">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque
          habitant morbi tristique senectus et netus et malesuada fames ac
          turpis egestas. Sed quis arcu eu mi sollicitudin molestie.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-2">
        <p>
          Quisque sit amet mi in erat pharetra suscipit. Fusce imperdiet ipsum
          quis augue efficitur, sed posuere purus maximus. Nam sollicitudin
          tellus sit amet sem viverra, nec dapibus arcu blandit.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-3">
        <p>
          Donec lobortis ante vel nulla tempor venenatis. In hac habitasse
          platea dictumst. Vivamus quis orci quis eros vulputate rutrum et in
          massa. Proin hendrerit sem ut tortor gravida aliquet.
        </p>
      </HandoffElement>
    </main>
  );
}
export type SnappyPage = typeof SnappyPage;
