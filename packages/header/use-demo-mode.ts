import { usePathname } from "next/navigation";

export const demoModes = [
  { label: "Snappy", speed: 2, value: "/snappy" },
  { label: "Boxes", speed: 2, value: "/boxes" },
  { label: "Heavy", speed: 1, value: "/heavy" },
];

export function useDemoMode() {
  const pathname = usePathname();
  return demoModes.find((mode) => mode.value === pathname);
}
export type useDemoMode = typeof useDemoMode;
