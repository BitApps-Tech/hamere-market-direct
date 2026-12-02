import type { ApiCategory, ApiMenuItem } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api";
import type { CatalogCategory, Product } from "@/data/products";
import bokChoyImage from "@/assets/product-bok-choy.jpg";

function resolveImageUrl(item: ApiMenuItem): string {
  const raw = item.image?.url || item.image?.path;
  if (!raw) return bokChoyImage;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("blob:")) {
    return raw;
  }
  const apiOrigin = getApiBaseUrl().replace(/\/api\/v1\/?$/, "");
  if (raw.startsWith("/")) return `${apiOrigin}${raw}`;
  return `${apiOrigin}/storage/${raw.replace(/^storage\//, "")}`;
}

export function mapApiCategory(category: ApiCategory): CatalogCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    order: category.order ?? 0,
  };
}

export function mapApiProduct(item: ApiMenuItem): Product {
  const slug = item.category?.slug || "uncategorized";

  return {
    id: item.id,
    en: item.name,
    zh: item.name_zh || item.name,
    category: slug,
    ...(item.category?.name ? { categoryName: item.category.name } : {}),
    price: Number(item.price) || 0,
    unit: item.unit || "",
    stock: item.stock_status === "preorder" ? "preorder" : "stock",
    image: resolveImageUrl(item),
  };
}
