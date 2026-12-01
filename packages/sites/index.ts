const localSites = [
  { href: "https://handoff.localhost/", name: "Handoff" },
  { href: "https://uniform.localhost/", name: "Uniform" },
  { href: "https://victor.localhost/", name: "Victor" },
  { href: "https://whiskey.localhost/", name: "Whiskey" },
] as const;

const productionSites = [
  { href: "https://handoff-website.vercel.app/", name: "Handoff" },
  { href: "https://handoff-uniform.garden/", name: "Uniform" },
  { href: "https://handoff-victor.garden/", name: "Victor" },
  { href: "https://handoff-whiskey.garden/", name: "Whiskey" },
] as const;

export const sites =
  process.env.VERCEL_ENV === "production" ? productionSites : localSites;

export default sites;
