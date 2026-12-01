import {
  adjectives,
  animals,
  colors,
  uniqueNamesGenerator,
} from "unique-names-generator";
import boxLocations from "./box-locations";

export const boxHandoffKeys = new Map<number, string[]>();
const usedKeys = new Set(["branding"]);

for (const [pageIndex, points] of Object.entries(boxLocations)) {
  const keys = points.map(([x, y], index) => {
    const seed = `${pageIndex}-${index}-${x}-${y}`;
    let attempt = 0;
    let key: string;

    do {
      key = uniqueNamesGenerator({
        dictionaries: [adjectives, colors, animals],
        seed: `${seed}-${attempt++}`,
        separator: "-",
      }).replace(/[^a-z0-9-]+/g, "-");
    } while (usedKeys.has(key));

    usedKeys.add(key);
    return key;
  });

  boxHandoffKeys.set(Number(pageIndex), keys);
}
