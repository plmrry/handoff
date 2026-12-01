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
) {
  const handoffPrefix = ":!!!:𓂩";
  const serializedMarker = "#" + encodeURI(handoffPrefix);
  const styles = Object.keys(properties) as HandoffStyle[];
  const encode = (value: string) => encodeURIComponent(value.toWellFormed());

  function getPayload(fragment: string) {
    if (fragment.startsWith("#" + handoffPrefix))
      return fragment.slice(1 + handoffPrefix.length);
    if (
      fragment.slice(0, serializedMarker.length).toUpperCase() ===
      serializedMarker
    )
      return fragment.slice(serializedMarker.length);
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
    try {
      const [x, y] = coordinates;
      return { id: decodeURIComponent(id), x, y };
    } catch {
      return;
    }
  }

  function readLegacy(entries: string, scrollX: number, scrollY: number) {
    const elements = new Map<string, HandoffMeasurement>();
    for (const entry of entries.split("|")) {
      const [id, value] = entry.split("=");
      if (!id || !value) continue;
      try {
        const decoded = decodeURIComponent(value).trim();
        let payload;
        if (decoded.startsWith("{")) {
          payload = JSON.parse(decoded);
        } else {
          const coordinates = parseNumbers(decoded);
          if (!coordinates) continue;
          const [top, left, bottom, right] = coordinates;
          payload = { bottom, left, right, top };
        }
        const { axis, text } = payload;
        if (axis !== undefined && axis !== "block" && axis !== "inline")
          continue;
        const { bottom, left, right, top } = payload.bounds ?? payload;
        const measurement: HandoffMeasurement = { axis, styles: {} };
        if ([bottom, left, right, top].every(Number.isFinite))
          measurement.bounds = getBounds(
            left + scrollX,
            top + scrollY,
            right - left,
            bottom - top,
          );
        if (typeof text === "string") measurement.text = text;
        for (const name of styles) {
          const style = payload.styles?.[name] ?? payload[name];
          if (typeof style === "string" && style)
            measurement.styles[name] = style;
        }
        if (hasFields(measurement))
          elements.set(decodeURIComponent(id), measurement);
      } catch {
        continue;
      }
    }
    return elements;
  }

  function read(fragment: string, scrollX = 0, scrollY = 0) {
    const elements = new Map<string, HandoffMeasurement>();
    const payload = getPayload(fragment);
    if (!payload) return elements;
    if (!payload.startsWith("pixels:") && payload.includes("="))
      return readLegacy(payload, scrollX, scrollY);
    let id = "";
    let current: HandoffMeasurement = { styles: {} };
    let legacyIndex = 0;
    for (const entry of payload.split("&")) {
      const [name, value, field, coordinates] = entry.split(":");
      try {
        if (name === "pixels") {
          if (id && hasFields(current)) elements.set(id, current);
          id = "";
          current = { styles: {} };
          if (!value) continue;
          const unkeyed = field === undefined && value.includes(",");
          const rect = unkeyed
            ? value
            : field === "bounds"
              ? coordinates
              : field;
          if (field === "bounds" && rect === undefined) continue;
          if (rect !== undefined) {
            const numbers = parseNumbers(rect);
            if (!numbers) continue;
            const [x, y, width, height] = numbers;
            current.bounds = getBounds(x, y, width, height);
            if (!current.bounds) continue;
          }
          id = unkeyed ? `box-${++legacyIndex}` : decodeURIComponent(value);
        } else if (id && value !== undefined) {
          const decoded = decodeURIComponent(value);
          if (name === "text") current.text = decoded;
          else if (name === "artwork" && decoded) current.artwork = decoded;
          else if (name === "box" && decoded === "1") current.box = true;
          else if (name === "clipX" && current.bounds) {
            const insets = parseNumbers(decoded, 2);
            if (
              insets &&
              isPartialClip(current.bounds.width, insets[0], insets[1])
            )
              current.clipX = { left: insets[0], right: insets[1] };
          } else if (name === "axis") {
            if (decoded === "block" || decoded === "inline")
              current.axis = decoded;
            else id = "";
          } else if (Object.hasOwn(properties, name) && decoded) {
            current.styles[name as HandoffStyle] = decoded;
          }
        }
      } catch {
        continue;
      }
    }
    if (id && hasFields(current)) elements.set(id, current);
    return elements;
  }

  function write(
    measurements: Iterable<readonly [string, HandoffMeasurement]>,
    scrollTarget?: { id: string; x: number; y: number },
  ) {
    const entries: string[] = [];
    for (const [id, measurement] of measurements) {
      if (!id || !hasFields(measurement)) continue;
      let header = `pixels:${encode(id)}`;
      if (measurement.bounds) {
        const { height, width, x, y } = measurement.bounds;
        if (!getBounds(x, y, width, height)) continue;
        header += `:bounds:${x},${y},${width},${height}`;
      }
      entries.push(header);
      if (measurement.bounds && measurement.clipX) {
        const { left, right } = measurement.clipX;
        if (isPartialClip(measurement.bounds.width, left, right))
          entries.push(`clipX:${left},${right}`);
      }
      if (measurement.axis) entries.push(`axis:${measurement.axis}`);
      if (measurement.artwork)
        entries.push(`artwork:${encode(measurement.artwork)}`);
      if (measurement.box) entries.push("box:1");
      if (measurement.text !== undefined)
        entries.push(`text:${encode(measurement.text)}`);
      for (const name of styles) {
        const value = measurement.styles[name];
        if (value) entries.push(`${name}:${encode(value)}`);
      }
    }
    if (!entries.length) return "";
    if (
      scrollTarget?.id &&
      Number.isFinite(scrollTarget.x) &&
      Number.isFinite(scrollTarget.y)
    )
      entries.push(
        `scrollTo:${encode(scrollTarget.id)}:${scrollTarget.x},${scrollTarget.y}`,
      );
    return "#" + handoffPrefix + entries.join("&");
  }

  return { isHandoff, properties, read, readScrollTarget, styles, write };
}
export type createHandoffFragmentCodec = typeof createHandoffFragmentCodec;
