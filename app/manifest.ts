import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Какалендар",
    short_name: "Какалендар",
    start_url: "/",
    display: "standalone",
    background_color: "#fff5f8",
    theme_color: "#fff5f8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
