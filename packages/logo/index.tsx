export default function Logo() {
  return (
    <svg
      aria-hidden="true"
      display="block"
      height="20"
      viewBox="0 0 100 100"
      width="20"
    >
      <polygon
        fill="currentColor"
        points="25,6.7 75,6.7 100,50 75,93.3 25,93.3 0,50"
      />
    </svg>
  );
}
export type Logo = typeof Logo;
