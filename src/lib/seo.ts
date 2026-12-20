export const siteConfig = {
  name: "ThoughtBuilding",
  tagline: "Build Thoughts. Share Ideas.",
  description: "A global multilingual writing community for thoughtful publishing.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  localeDefault: "en_US",
};

export function absoluteUrl(path: string) {
  const base = siteConfig.url.replace(/\/$/, "");
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}
