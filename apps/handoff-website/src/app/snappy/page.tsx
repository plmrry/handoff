import HandoffElement from "@packages/handoff/handoff-element";

export default function SnappyPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-6 py-12 leading-relaxed">
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-1">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer at
          erat non justo porta facilisis. Nulla facilisi. Praesent vitae lacus
          sed augue interdum finibus, ut pharetra quam.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-2">
        <p>
          Sed ut perspiciatis unde omnis iste natus error sit voluptatem
          accusantium doloremque laudantium. Donec a massa eget augue dignissim
          suscipit. Mauris nec ante vitae orci fermentum cursus.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-3">
        <p>
          Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis
          suscipit laboriosam? Morbi vel mi non sem commodo feugiat. Nam euismod
          risus sit amet urna posuere, eget laoreet leo malesuada.
        </p>
      </HandoffElement>
    </main>
  );
}
export type SnappyPage = typeof SnappyPage;
