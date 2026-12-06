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
    textWrap: "nowrap",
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

await test("requires a delimited first ID before reading measurements or a scroll target", () => {
  for (const payload of [
    "pixels:title:bounds:1,2,3,4",
    "title=%7B%22text%22%3A%22Hi%22%7D",
    "title=1,2,3,4",
    "____title&text:missing-leading-delimiter",
  ]) {
    const hash = marker + payload + "&scrollTo:boxes:1,2";
    assert.equal(codec.isHandoff(hash), false);
    assert.equal(codec.read(hash).size, 0);
    assert.equal(codec.readScrollTarget(hash), undefined);
  }
});

await test("the playground round-trips named records under its own marker", () => {
  const playground = createHandoffFragmentCodec(
    handoffStyleProperties,
    "#xywh=",
  );
  const url = new URL("https://example.com/v2");
  url.hash = playground.write([
    [
      "box",
      {
        bounds: { height: 4, width: 3.125, x: 1, y: 2 },
        styles: { fontSize: "12.375px" },
      },
    ],
  ]);
  assert.equal(url.hash, "#xywh=&____box&bounds:1,2,3.1,4&fontSize:12.4px");
  assert.deepEqual(
    [...playground.read(url.hash)],
    [
      [
        "box",
        {
          bounds: { height: 4, width: 3.1, x: 1, y: 2 },
          styles: { fontSize: "12.4px" },
        },
      ],
    ],
  );
  assert.equal(codec.isHandoff(url.hash), false);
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
