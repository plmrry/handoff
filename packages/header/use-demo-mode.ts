import { usePathname } from "next/navigation";

export const demoModes = [
  { label: "Tour", speed: 1, value: "/" },
  { label: "Slow-mo", speed: 0.2, value: "/slow" },
  { label: "Snappy", speed: 2, value: "/snappy" },
  { label: "Boxes", speed: 2, value: "/boxes" },
  { label: "Heavy", speed: 1, value: "/heavy" },
];

export function useDemoMode() {
  const pathname = usePathname();
  return demoModes.find((mode) => mode.value === pathname);
}
export type useDemoMode = typeof useDemoMode;
