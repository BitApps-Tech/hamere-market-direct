// Order statuses
export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export const ORDER_STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'primary',
  ready: 'success',
  completed: 'default',
  cancelled: 'error',
} as const;

// Order types
export const ORDER_TYPES = [
  { value: 'pickup', label: 'Pickup' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'dinein', label: 'Dine In' },
] as const;

// Setting types
export const SETTING_TYPES = {
  TEXT: 'text',
  JSON: 'json',
  BOOLEAN: 'boolean',
  IMAGE: 'image',
} as const;

// Setting groups
export const SETTING_GROUPS = {
  SITE: 'site',
  SEO: 'seo',
  SOCIAL: 'social',
  ORDERS: 'orders',
} as const;

