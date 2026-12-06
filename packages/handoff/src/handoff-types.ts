export const transferableStyles = [
  "backgroundColor",
  "borderRadius",
  "boxShadow",
  "color",
  "fontFamily",
  "fontSize",
  "fontStyle",
  "fontWeight",
  "labelColor",
  "letterSpacing",
  "lineHeight",
  "opacity",
  "outlineColor",
  "outlineStyle",
  "outlineWidth",
  "textDecorationColor",
  "textDecorationLine",
  "textDecorationStyle",
  "textTransform",
] as const;
export type HandoffStyle = (typeof transferableStyles)[number];

export type HandoffMeasurement = {
  artwork?: string;
  axis?: "block" | "inline";
  bounds?: { height: number; width: number; x: number; y: number };
  box?: boolean;
  clipX?: { left: number; right: number };
  styles: Partial<Record<HandoffStyle, string>>;
  text?: string;
};

type ScrollTarget = { id: string; x: number; y: number };

export type HandoffCodec = {
  isHandoff: (fragment: string) => boolean;
  properties: Record<HandoffStyle, string>;
  read: (
    fragment: string,
    scrollX: number,
    scrollY: number,
  ) => Map<string, HandoffMeasurement>;
  readScrollTarget: (fragment: string) => ScrollTarget | undefined;
  styles: readonly HandoffStyle[];
  write: (
    measurements: Iterable<readonly [string, HandoffMeasurement]>,
    scrollTarget?: ScrollTarget,
  ) => string;
};
