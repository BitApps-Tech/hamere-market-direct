const API_URL = (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000/api/v1";

export type ApiMenuItem = {
  id: number;
  name: string;
  name_zh?: string | null;
  slug: string;
  description?: string | null;
  price: number;
  unit?: string | null;
  stock_status?: "stock" | "preorder" | null;
  is_special?: boolean;
  is_active?: boolean;
  category_id?: number;
  category?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  image?: {
    id: number;
    url?: string;
    path?: string;
  } | null;
};

export type ApiCategory = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_active?: boolean;
  order?: number;
  menu_items?: ApiMenuItem[];
};

export type ApiSettingRow = {
  key: string;
  value: string;
  group?: string;
};

export type SiteSettings = {
  site_name?: string;
  phone?: string;
  whatsapp?: string;
  wechat?: string;
  hours?: string;
  address?: string;
  email?: string;
};

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as { data?: unknown };
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as { data?: unknown };
      if (Array.isArray(nested.data)) return nested.data as T[];
    }
  }
  return [];
}

export async function fetchPublicProducts(): Promise<ApiMenuItem[]> {
  const json = await apiFetch<unknown>("/public/menu-items");
  return unwrapList<ApiMenuItem>(json);
}

export async function fetchPublicCategories(): Promise<ApiCategory[]> {
  const json = await apiFetch<unknown>("/public/menu-categories");
  return unwrapList<ApiCategory>(json).filter((category) => category.is_active !== false);
}

export async function fetchPublicSettings(): Promise<SiteSettings> {
  const json = await apiFetch<{ success?: boolean; data?: Record<string, ApiSettingRow[] | unknown> }>(
    "/public/settings",
  );
  const siteGroup = json?.data?.["site"];
  let rows: ApiSettingRow[] = [];
  if (Array.isArray(siteGroup)) {
    rows = siteGroup;
  } else if (siteGroup && typeof siteGroup === "object" && Array.isArray((siteGroup as { data?: unknown }).data)) {
    rows = (siteGroup as { data: ApiSettingRow[] }).data;
  }
  const settings: SiteSettings = {};
  for (const row of rows) {
    if (row && typeof row === "object" && "key" in row) {
      settings[row.key as keyof SiteSettings] = String((row as ApiSettingRow).value ?? "");
    }
  }
  return settings;
}

export type PlaceOrderPayload = {
  customer_name: string;
  phone: string;
  order_type: "delivery" | "pickup" | "dinein";
  delivery_address?: string;
  note?: string;
  items: Array<{
    menu_item_id?: number | null;
    name: string;
    qty: number;
    unit_price: number;
  }>;
  sourcing_requests?: Array<{
    item_name: string;
    quantity?: string;
    unit?: string;
    notes?: string;
    image_id?: number | null;
  }>;
};

export async function placeOrder(payload: PlaceOrderPayload) {
  return apiFetch<{
    success: boolean;
    message: string;
    data: {
      code: string;
      order: { id: number; code: string; status: string; total: number };
    };
  }>("/public/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function uploadPublicMedia(file: File) {
  const form = new FormData();
  form.append("file", file);
  form.append("title", file.name);
  return apiFetch<{
    success: boolean;
    data: { id: number; url?: string };
  }>("/public/media", {
    method: "POST",
    body: form,
  });
}

export function getApiBaseUrl() {
  return API_URL;
}
