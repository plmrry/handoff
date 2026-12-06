import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {
  createHandoffFragmentCodec,
  handoffStyleProperties,
} from "@packages/handoff-hash-codec";

const codec = createHandoffFragmentCodec(handoffStyleProperties);
const marker = "#:!!!:𓂩";

await test("writes a delimited ID before every record, including bounds-free records", () => {
  const hash = codec.write([
    ["title", { styles: { fontSize: "17.578px" }, text: "Hello" }],
    ["bar", { bounds: { height: 48, width: 100, x: 0, y: 0 }, styles: {} }],
  ]);
  assert.equal(
    hash,
    marker + "&____title&text:Hello&fontSize:17.6px&____bar&bounds:0,0,100,48",
  );
  assert.deepEqual(
    [...codec.read(hash)],
    [
      ["title", { styles: { fontSize: "17.6px" }, text: "Hello" }],
      ["bar", { bounds: { height: 48, width: 100, x: 0, y: 0 }, styles: {} }],
    ],
  );
});

await test("rounds bounds, clipping, and scroll offsets and preserves artwork and box metadata", () => {
  const hash = codec.write(
    [
      [
        "flag",
        {
          artwork: "signal:𓂩",
          axis: "inline",
          bounds: {
            height: 47.96875,
            width: 106.234375,
            x: -11.28125,
            y: -0.015625,
          },
          box: true,
          clipX: { left: 2.15625, right: 1.234375 },
          styles: {},
        },
      ],
    ],
    { id: "boxes & flags", x: -0.046875, y: 92.96875 },
  );
  assert.ok(hash.includes("&bounds:-11.3,0,106.2,48&clipX:2.2,1.2"));
  assert.ok(hash.endsWith("&scrollTo:boxes%20%26%20flags:0,93"));
  assert.deepEqual(codec.read(hash).get("flag"), {
    artwork: "signal:𓂩",
    axis: "inline",
    bounds: { height: 48, width: 106.2, x: -11.3, y: 0 },
    box: true,
    clipX: { left: 2.2, right: 1.2 },
    styles: {},
  });
  assert.deepEqual(codec.readScrollTarget(hash), {
    id: "boxes & flags",
    x: 0,
    y: 93,
  });
});

await test("rounds each CSS pixel length inside compound values and preserves other units", () => {
  const styles = {
    borderRadius: "3.141px 5.125% / 1.96875px calc(25.678% - 2*.578px)",
    boxShadow:
      "rgba(0, 1, 2, 0.456) -.78125px 2.345px 3.015px, 0px 1.25e1px 6.789px red",
    fontWeight: "432.125",
    letterSpacing: "-.03125px",
    lineHeight: "normal",
    opacity: "0.456",
    outlineWidth: "1.875PX",
  };
  const hash = codec.write([["box", { styles, text: "Keep 12.345px" }]]);
  assert.deepEqual(codec.read(hash).get("box"), {
    styles: {
      ...styles,
      borderRadius: "3.1px 5.125% / 2px calc(25.678% - 2*0.6px)",
      boxShadow: "rgba(0, 1, 2, 0.456) -0.8px 2.3px 3px, 0px 12.5px 6.8px red",
      letterSpacing: "0px",
      outlineWidth: "1.9px",
    },
    text: "Keep 12.345px",
  });
});

await test("keeps at most two CSS families and honors quoted and escaped commas", () => {
  for (const [input, expected] of [
    ["serif", "serif"],
    ['"12.345px", sans-serif', '"12.345px", sans-serif'],
    ["system-ui, Arial, Helvetica, sans-serif", "system-ui, Arial"],
    [
      "\"𓂩, Display\", 'Text, Regular', serif",
      "\"𓂩, Display\", 'Text, Regular'",
    ],
    ['"A\\", B", Font\\,Two, serif', '"A\\", B", Font\\,Two'],
  ]) {
    const hash = codec.write([["title", { styles: { fontFamily: input } }]]);
    assert.equal(codec.read(hash).get("title")?.styles.fontFamily, expected);
  }
});

await test("reused values retain the normalization for each style", () => {
  const value = "var(--theme, 12.345px)";
  const styles = { fontFamily: value, fontSize: value, lineHeight: value };
  const hash = codec.write([
    ["heading", { styles }],
    ["subtitle", { styles }],
  ]);
  const expected = {
    fontFamily: value,
    fontSize: "var(--theme, 12.3px)",
    lineHeight: "var(--theme, 12.3px)",
  };
  assert.deepEqual(
    codec.read(hash),
    new Map([
      ["heading", { styles: expected }],
      ["subtitle", { styles: expected }],
    ]),
  );
});

await test("preserves delimiters and Unicode through URL.hash serialization", () => {
  const id = "____a&____b:=#%|,+𓂩";
  const text = "  &____new&text:fake&scrollTo:top:0,0 %=+𓂩  ";
  const url = new URL("https://example.com/");
  url.hash = codec.write([
    [id, { styles: {}, text }],
    ["empty", { styles: {}, text: "" }],
  ]);
  assert.ok(url.hash.startsWith("#:!!!:%F0%93%82%A9&____"));
  for (const hash of [
    url.hash,
    url.hash.replace("%F0%93%82%A9", "%f0%93%82%a9"),
  ]) {
    assert.ok(codec.isHandoff(hash));
    assert.deepEqual(
      [...codec.read(hash)],
      [
        [id, { styles: {}, text }],
        ["empty", { styles: {}, text: "" }],
      ],
    );
    assert.equal(codec.readScrollTarget(hash), undefined);
  }
});

await test("omits unusable geometry and preserves text when rounded bounds collapse", () => {
  const tiny = { height: 1, width: 0.03125, x: 0, y: 0 };
  const hash = codec.write([
    ["metadata", { axis: "block", box: true, styles: {} }],
    ["", { styles: {}, text: "missing ID" }],
    ["invalid", { bounds: { ...tiny, x: NaN }, styles: {} }],
    ["tiny", { axis: "block", bounds: tiny, styles: {} }],
    ["label", { bounds: tiny, styles: {}, text: "Hi" }],
    [
      "clip",
      {
        bounds: { ...tiny, width: 3.625 },
        clipX: { left: 1.199, right: 2.399 },
        styles: {},
      },
    ],
  ]);
  assert.equal(hash, marker + "&____label&text:Hi&____clip&bounds:0,0,3.6,1");
  assert.equal(codec.write([], { id: "boxes", x: 1, y: 2 }), "");
});

await test("ignores unrelated anchors and isolates malformed records", () => {
  assert.equal(codec.isHandoff("#boxes"), false);
  assert.equal(codec.read("#boxes").size, 0);
  const hash =
    marker +
    "&____first&text:yes&____%ZZ&text:orphan&____bad&bounds:0,,2,3&text:no&____bad-axis&text:no&axis:diagonal&____last&text:%ZZ&color:red&__proto__:bad";
  assert.deepEqual(
    [...codec.read(hash)],
    [
      ["first", { styles: {}, text: "yes" }],
      ["last", { styles: { color: "red" } }],
    ],
  );
  for (const field of [
    "scrollTo:%ZZ:1,2",
    "scrollTo:boxes:1,NaN",
    "scrollTo:boxes:1,2:3",
  ]) {
    assert.equal(codec.readScrollTarget(hash + "&" + field), undefined);
  }
});

await test("reads keyed and unkeyed pixels records at their original precision", () => {
  const hash =
    marker +
    "pixels:title:bounds:0,1.234,32,16&clipX:0.125,0&fontFamily:A%2C%20B%2C%20C&pixels:old:1,2,3,4&pixels:9,8,7,6&pixels:label&text:Hi&scrollTo:boxes:1.234,2";
  assert.deepEqual(
    [...codec.read(hash)],
    [
      [
        "title",
        {
          bounds: { height: 16, width: 32, x: 0, y: 1.234 },
          clipX: { left: 0.125, right: 0 },
          styles: { fontFamily: "A, B, C" },
        },
      ],
      ["old", { bounds: { height: 4, width: 3, x: 1, y: 2 }, styles: {} }],
      ["box-1", { bounds: { height: 6, width: 7, x: 9, y: 8 }, styles: {} }],
      ["label", { styles: {}, text: "Hi" }],
    ],
  );
  assert.deepEqual(codec.readScrollTarget(hash), {
    id: "boxes",
    x: 1.234,
    y: 2,
  });
});

await test("reads older JSON and rectangle tuples relative to the supplied scroll offsets", () => {
  const json = {
    axis: "block",
    bounds: { bottom: 9, left: 6, right: 24, top: 1 },
    fontSize: "14.345px",
    text: "Uniform",
  };
  const hash =
    marker +
    "bad=%ZZ|title=" +
    encodeURIComponent(JSON.stringify(json)) +
    "|bar=3,2,8,12";
  assert.deepEqual(
    [...codec.read(hash, 10, 100)],
    [
      [
        "title",
        {
          axis: "block",
          bounds: { height: 8, width: 18, x: 16, y: 101 },
          styles: { fontSize: "14.345px" },
          text: "Uniform",
        },
      ],
      [
        "bar",
        {
          axis: undefined,
          bounds: { height: 5, width: 10, x: 12, y: 103 },
          styles: {},
        },
      ],
    ],
  );
});

await test("the playground accepts saved links and writes new records under its own marker", () => {
  const playground = createHandoffFragmentCodec(
    handoffStyleProperties,
    "#xywh=",
  );
  const old = playground.read(
    "#xywh=pixels:box:bounds:1,2,3.125,4&fontSize:12.375px",
  );
  assert.equal(
    playground.write(old),
    "#xywh=&____box&bounds:1,2,3.1,4&fontSize:12.4px",
  );
  assert.equal(codec.read(playground.write(old)).size, 0);
});

await test("the stringified factory runs in an isolated inline bootstrap", () => {
  const isolated = vm.runInNewContext(
    "(" +
      createHandoffFragmentCodec.toString() +
      ")(" +
      JSON.stringify(handoffStyleProperties) +
      ")",
  ) as ReturnType<typeof createHandoffFragmentCodec>;
  const hash = isolated.write([
    ["title", { styles: { fontFamily: "A, B, C", fontSize: "16.781px" } }],
  ]);
  assert.equal(hash, marker + "&____title&fontFamily:A%2C%20B&fontSize:16.8px");
  assert.equal(isolated.read(hash).get("title")?.styles.fontSize, "16.8px");
});
