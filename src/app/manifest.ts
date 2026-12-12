import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Work Adda — Sircilla Local Workers",
    short_name: "Work Adda",
    description:
      "Find trusted electricians, plumbers, powerloom mechanics, drivers, and local workers in Sircilla. Call or WhatsApp directly with zero commission.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF9F5",
    theme_color: "#0F172A",
    icons: [
      {
        src: "/logo.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
    shortcuts: [
      {
        name: "Search Workers",
        short_name: "Search",
        url: "/search",
      },
      {
        name: "Saved Workers",
        short_name: "Saved",
        url: "/saved",
      },
      {
        name: "Worker Portal",
        short_name: "Portal",
        url: "/manage",
      },
    ],
  };
}
