import os from "node:os";
import type { HandoffMeasurement } from "@packages/handoff-hash-codec";
import {
  createHandoffFragmentCodec,
  handoffStyleProperties,
} from "@packages/handoff-hash-codec";

const codec = createHandoffFragmentCodec(handoffStyleProperties);
const scrollTarget = { id: "boxes", x: 0, y: 243.78125 };

function medianMicroseconds(iterations: number, operation: () => number) {
  const runs = Array.from({ length: iterations });
  function sample() {
    let checksum = 0;
    const start = performance.now();
    for (const _ of runs) checksum += operation();
    const elapsed = performance.now() - start;
    if (!checksum) throw new Error("Expected a nonempty handoff");
    return (elapsed * 1000) / iterations;
  }
  sample();
  const samples = Array.from({ length: 9 }, sample).toSorted((a, b) => a - b);
  return samples[4];
}

console.log(
  `${process.version} · ${os.cpus()[0].model} · median of 9 warmed batches`,
);
for (const count of [1, 10, 100]) {
  const measurements = new Map<string, HandoffMeasurement>();
  for (const index of Array.from({ length: count }).keys()) {
    const styles =
      index % 3 === 2
        ? {}
        : {
            borderRadius: "3.84375px",
            boxShadow: "0px 1.234375px 5.625px rgba(0, 0, 0, 0.125)",
            color: "rgb(250, 250, 250)",
            fontFamily: '"Geist Sans", Arial, Helvetica, sans-serif',
            fontSize: "17.578125px",
            letterSpacing: "-0.734375px",
            lineHeight: "24.375px",
          };
    measurements.set(`site-item-${index}`, {
      axis: "inline",
      bounds: {
        height: 32.28125,
        width: 104.5625,
        x: index * 12.359375,
        y: index + 6.078125,
      },
      styles,
      text: `Item ${index}`,
    });
  }
  const url = new URL("https://example.com/");
  url.hash = codec.write(measurements, scrollTarget);
  const hash = url.hash;
  if (codec.read(hash).size !== count)
    throw new Error("Incomplete decoded fixture");
  const iterations = 10_000 / count;
  const encode = medianMicroseconds(
    iterations,
    () => codec.write(measurements, scrollTarget).length,
  );
  const decode = medianMicroseconds(
    iterations,
    () => codec.read(hash).size + (codec.readScrollTarget(hash) ? 1 : 0),
  );
  console.log(
    `${count} participant(s) · ${Buffer.byteLength(hash)} URL fragment bytes · ${iterations} iterations/batch · encode ${encode.toFixed(2)} µs · decode ${decode.toFixed(2)} µs`,
  );
}
