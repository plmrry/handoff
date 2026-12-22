import createShareImage from "@packages/share-image";
import sites from "@packages/sites";
import fs from "node:fs/promises";
import path from "node:path";

export const alt = "Handoff, part of a demo of cross-domain view transitions";
export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

export default async function OpenGraphImage() {
  return createShareImage({
    domain: new URL(sites[0].href).host,
    flag: await fs.readFile(
      path.join(process.cwd(), "src/app/icon.svg"),
      "utf8",
    ),
    size,
  });
}
export type OpenGraphImage = typeof OpenGraphImage;
