import { useEffect, useState } from "react";
import {
  fetchPublicCategories,
  fetchPublicProducts,
  fetchPublicSettings,
  type SiteSettings,
} from "@/lib/api";
import { mapApiCategory, mapApiProduct } from "@/lib/mappers";
import type { CatalogCategory, Product } from "@/data/products";

export function useCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [items, apiCategories, siteSettings] = await Promise.all([
          fetchPublicProducts(),
          fetchPublicCategories().catch(() => []),
          fetchPublicSettings().catch(() => ({}) as SiteSettings),
        ]);
        if (cancelled) return;
        setProducts(items.filter((item) => item.is_active !== false).map(mapApiProduct));
        setCategories(
          apiCategories
            .map(mapApiCategory)
            .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)),
        );
        setSettings(siteSettings);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load catalog");
          setProducts([]);
          setCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, categories, settings, loading, error };
}
