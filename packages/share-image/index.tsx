import { ImageResponse } from "next/og";

export default function createShareImage(props: {
  domain: string;
  flag: string;
  size: { height: number; width: number };
}) {
  return new ImageResponse(
    <div
      style={{
        background: "#000",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "space-between",
        padding: 72,
        width: "100%",
      }}
    >
      {/* oxlint-disable-next-line nextjs/no-img-element -- ImageResponse renders plain images only. */}
      <img
        alt=""
        height={200}
        src={`data:image/svg+xml,${encodeURIComponent(props.flag)}`}
        width={200}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 92, letterSpacing: "-0.05em" }}>
          {props.domain}
        </div>
        <div style={{ color: "#05df72", fontSize: 40 }}>
          cross-domain view transitions
        </div>
      </div>
    </div>,
    props.size,
  );
}
export type createShareImage = typeof createShareImage;
