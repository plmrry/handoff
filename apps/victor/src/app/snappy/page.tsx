import HandoffElement from "@packages/handoff/handoff-element";

export default function SnappyPage() {
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-6 py-12 leading-relaxed">
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-1">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean id
          mauris eget lacus luctus convallis. Vestibulum ante ipsum primis in
          faucibus orci luctus et ultrices posuere cubilia curae.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-2">
        <p>
          Praesent finibus felis eget massa semper, at posuere eros pretium. Sed
          accumsan nisi vitae elit lobortis, sed fermentum felis gravida. Nunc
          vitae libero vel arcu sagittis interdum.
        </p>
      </HandoffElement>
      <HandoffElement axis="block" data-handoff-id="snappy-paragraph-3">
        <p>
          Etiam at quam eu libero scelerisque interdum. Cras in metus et nibh
          ultricies sollicitudin. Vivamus imperdiet, justo sit amet gravida
          malesuada, risus eros mattis lacus, nec congue ligula lacus sed leo.
        </p>
      </HandoffElement>
    </main>
  );
}
export type SnappyPage = typeof SnappyPage;
