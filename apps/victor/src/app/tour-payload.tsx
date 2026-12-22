"use client";

import {
  createHandoffFragmentCodec,
  handoffStyleProperties,
} from "@packages/handoff-hash-codec";
import Payload from "@packages/tour/payload";

const codec = createHandoffFragmentCodec(handoffStyleProperties);

export default function TourPayload() {
  return <Payload read={codec.read} />;
}
export type TourPayload = typeof TourPayload;
