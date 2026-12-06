export const handoffStyleProperties = {
  backgroundColor: "background-color",
  borderRadius: "border-radius",
  boxShadow: "box-shadow",
  color: "color",
  fontFamily: "font-family",
  fontSize: "font-size",
  fontStyle: "font-style",
  fontWeight: "font-weight",
  labelColor: "color",
  letterSpacing: "letter-spacing",
  lineHeight: "line-height",
  opacity: "opacity",
  outlineColor: "outline-color",
  outlineStyle: "outline-style",
  outlineWidth: "outline-width",
  textDecorationColor: "text-decoration-color",
  textDecorationLine: "text-decoration-line",
  textDecorationStyle: "text-decoration-style",
  textTransform: "text-transform",
  textWrap: "text-wrap",
} as const;

export type HandoffStyle = keyof typeof handoffStyleProperties;

export type HandoffMeasurement = {
  artwork?: string;
  axis?: "block" | "inline";
  bounds?: { height: number; width: number; x: number; y: number };
  box?: boolean;
  clipX?: { left: number; right: number };
  styles: Partial<Record<HandoffStyle, string>>;
  text?: string;
};

export function createHandoffFragmentCodec(
  properties: typeof handoffStyleProperties,
  marker = "#:!!!:𓂩",
) {
  const serializedMarker = encodeURI(marker);
  const styles = Object.keys(properties) as HandoffStyle[];
  const encode = (value: string) => encodeURIComponent(value.toWellFormed());

  function decode(value: string) {
    if (!value.includes("%")) return value;
    try {
      return decodeURIComponent(value);
    } catch {
      return;
    }
  }

  function getPayload(fragment: string) {
    let offset: number;
    if (fragment.startsWith(marker)) offset = marker.length;
    else if (
      serializedMarker !== marker &&
      fragment.slice(0, serializedMarker.length).toUpperCase() ===
        serializedMarker.toUpperCase()
    )
      offset = serializedMarker.length;
    else return;
    if (fragment.startsWith("&____", offset)) return fragment.slice(offset + 1);
  }

  function isHandoff(fragment: string) {
    return getPayload(fragment) !== undefined;
  }

  function parseNumbers(value: string, count = 4) {
    const parts = value.split(",");
    if (parts.length !== count || parts.some((part) => !part.trim())) return;
    const numbers = parts.map(Number);
    return numbers.every(Number.isFinite) ? numbers : undefined;
  }

  function getBounds(x: number, y: number, width: number, height: number) {
    if ([x, y, width, height].every(Number.isFinite) && width > 0 && height > 0)
      return { height, width, x, y };
  }

  function readBounds(value: string) {
    const numbers = parseNumbers(value);
    if (numbers) {
      const [x, y, width, height] = numbers;
      return getBounds(x, y, width, height);
    }
  }

  function isPartialClip(width: number, left: number, right: number) {
    return left >= 0 && right >= 0 && left + right > 0 && left + right < width;
  }

  function hasFields(measurement: HandoffMeasurement) {
    return (
      measurement.bounds ||
      measurement.artwork ||
      measurement.text !== undefined ||
      Object.keys(measurement.styles).length
    );
  }

  function readScrollTarget(fragment: string) {
    const payload = getPayload(fragment);
    if (!payload) return;
    const lastField = payload.slice(payload.lastIndexOf("&") + 1);
    const [name, id, offsets, extra] = lastField.split(":");
    if (name !== "scrollTo" || !id || !offsets || extra !== undefined) return;
    const coordinates = parseNumbers(offsets, 2);
    if (!coordinates) return;
    const decodedId = decode(id);
    if (decodedId === undefined) return;
    const [x, y] = coordinates;
    return { id: decodedId, x, y };
  }

  function read(fragment: string) {
    const elements = new Map<string, HandoffMeasurement>();
    const payload = getPayload(fragment);
    if (!payload) return elements;
    let id: string | undefined;
    let current: HandoffMeasurement = { styles: {} };
    for (const entry of payload.split("&")) {
      if (entry.startsWith("____")) {
        if (id && hasFields(current)) elements.set(id, current);
        current = { styles: {} };
        id = decode(entry.slice(4));
        continue;
      }
      if (!id) continue;
      const separator = entry.indexOf(":");
      if (separator < 0) continue;
      const name = entry.slice(0, separator);
      const decoded = decode(entry.slice(separator + 1));
      if (decoded === undefined) continue;
      if (name === "bounds") {
        current.bounds = readBounds(decoded);
        if (!current.bounds) id = "";
      } else if (name === "text") current.text = decoded;
      else if (name === "artwork" && decoded) current.artwork = decoded;
      else if (name === "box" && decoded === "1") current.box = true;
      else if (name === "clipX" && current.bounds) {
        const insets = parseNumbers(decoded, 2);
        if (insets && isPartialClip(current.bounds.width, insets[0], insets[1]))
          current.clipX = { left: insets[0], right: insets[1] };
      } else if (name === "axis") {
        if (decoded === "block" || decoded === "inline") current.axis = decoded;
        else id = "";
      } else if (Object.hasOwn(properties, name) && decoded) {
        current.styles[name as HandoffStyle] = decoded;
      }
    }
    if (id && hasFields(current)) elements.set(id, current);
    return elements;
  }

  function roundPixel(value: number) {
    return Number.isInteger(value) ? value : Math.round(value * 10) / 10;
  }

  function firstTwoFamilies(value: string) {
    let quote = "";
    let escaped = false;
    let commas = 0;
    let index = 0;
    for (const character of value) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (quote) {
        if (character === quote) quote = "";
      } else if (character === '"' || character === "'") quote = character;
      else if (character === "," && ++commas === 2)
        return value.slice(0, index).trimEnd();
      index += character.length;
    }
    return value;
  }

  function encodeStyle(name: HandoffStyle, value: string) {
    if (name === "fontFamily") return encode(firstTwoFamilies(value));
    if (/px/i.test(value))
      value = value.replace(
        /(^|[\s(,/*])([+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?)px\b/gi,
        (_, prefix: string, number: string) =>
          prefix + roundPixel(Number(number)) + "px",
      );
    return encode(value);
  }

  function write(
    measurements: Iterable<readonly [string, HandoffMeasurement]>,
    scrollTarget?: { id: string; x: number; y: number },
  ) {
    const entries: string[] = [];
    const encodedFontFamilies = new Map<string, string>();
    const encodedStyles = new Map<string, string>();
    for (const [id, measurement] of measurements) {
      if (!id) continue;
      const fields: string[] = [];
      if (measurement.bounds) {
        const { height, width, x, y } = measurement.bounds;
        if (!getBounds(x, y, width, height)) continue;
        const roundedWidth = roundPixel(width);
        const roundedHeight = roundPixel(height);
        if (roundedWidth && roundedHeight) {
          fields.push(
            `bounds:${roundPixel(x)},${roundPixel(y)},${roundedWidth},${roundedHeight}`,
          );
          if (measurement.clipX) {
            const left = roundPixel(measurement.clipX.left);
            const right = roundPixel(measurement.clipX.right);
            const clippedWidth = roundPixel(left + right);
            if (
              isPartialClip(
                width,
                measurement.clipX.left,
                measurement.clipX.right,
              ) &&
              clippedWidth > 0 &&
              clippedWidth < roundedWidth
            )
              fields.push(`clipX:${left},${right}`);
          }
        }
      }
      if (measurement.artwork)
        fields.push(`artwork:${encode(measurement.artwork)}`);
      if (measurement.text !== undefined)
        fields.push(`text:${encode(measurement.text)}`);
      for (const name of styles) {
        const value = measurement.styles[name];
        if (!value) continue;
        const cache =
          name === "fontFamily" ? encodedFontFamilies : encodedStyles;
        let encoded = cache.get(value);
        if (encoded === undefined) {
          encoded = encodeStyle(name, value);
          cache.set(value, encoded);
        }
        fields.push(`${name}:${encoded}`);
      }
      if (!fields.length) continue;
      entries.push(`____${encode(id)}`, ...fields);
      if (measurement.axis) entries.push(`axis:${measurement.axis}`);
      if (measurement.box) entries.push("box:1");
    }
    if (!entries.length) return "";
    if (
      scrollTarget?.id &&
      Number.isFinite(scrollTarget.x) &&
      Number.isFinite(scrollTarget.y)
    )
      entries.push(
        `scrollTo:${encode(scrollTarget.id)}:${roundPixel(scrollTarget.x)},${roundPixel(scrollTarget.y)}`,
      );
    return marker + "&" + entries.join("&");
  }

  return { isHandoff, properties, read, readScrollTarget, styles, write };
}
export type createHandoffFragmentCodec = typeof createHandoffFragmentCodec;
