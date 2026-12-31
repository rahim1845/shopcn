import type { MetadataRoute } from "next";
import { galleryItems } from "@/lib/gallery";
import { REGISTRY_URL } from "@/lib/site";
import { products } from "./demo/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/components",
    ...galleryItems().map((i) => `/components/${i.name}`),
    "/comparison",
    "/demo",
    "/demo/products",
    ...products.map((p) => `/demo/products/${p.handle}`),
    "/demo/help",
    "/demo/help/shipping-returns",
    "/demo/help/contact",
  ].map((path) => ({ url: `${REGISTRY_URL}${path}` }));
}
