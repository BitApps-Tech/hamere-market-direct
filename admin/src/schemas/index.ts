import { z } from 'zod';

// Menu Category Schema
export const menuCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  slug: z.string().optional(),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type MenuCategoryFormData = z.infer<typeof menuCategorySchema>;

// Menu Item Schema
export const menuItemSchema = z.object({
  category_id: z.number().int().positive('Category is required'),
  name: z.string().min(1, 'Name is required').max(255),
  slug: z.string().optional(),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  is_special: z.boolean().default(false),
  is_active: z.boolean().default(true),
  image_id: z.number().int().positive().nullable().optional(),
  order: z.number().int().min(0).default(0),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;

// Specialty Schema
export const specialtySchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  excerpt: z.string().optional(),
  description: z.string().optional(),
  image_id: z.number().int().positive().nullable().optional(),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type SpecialtyFormData = z.infer<typeof specialtySchema>;

// Gallery Item Schema
export const galleryItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  caption: z.string().optional(),
  image_id: z.number().int().positive('Image is required'),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type GalleryItemFormData = z.infer<typeof galleryItemSchema>;

// Media Schema
export const mediaSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  alt: z.string().optional(),
});

export type MediaFormData = z.infer<typeof mediaSchema>;

// Order Schema
export const orderSchema = z.object({
  customer_name: z.string().min(1, 'Customer name is required').max(255),
  phone: z.string().min(1, 'Phone is required').max(20),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  order_type: z.enum(['pickup', 'delivery', 'dinein']),
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']).default('pending'),
  scheduled_at: z.string().optional(),
  note: z.string().optional(),
});

export type OrderFormData = z.infer<typeof orderSchema>;

// Order Item Schema
export const orderItemSchema = z.object({
  menu_item_id: z.number().int().positive(),
  name: z.string().min(1, 'Name is required'),
  qty: z.number().int().positive('Quantity must be at least 1'),
  unit_price: z.number().min(0),
});

export type OrderItemFormData = z.infer<typeof orderItemSchema>;

// Contact Message Schema
export const contactMessageSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(1, 'Message is required'),
});

export type ContactMessageFormData = z.infer<typeof contactMessageSchema>;

// Settings Schema
export const settingsSchema = z.object({
  group: z.string(),
  key: z.string(),
  value: z.any(),
  type: z.enum(['text', 'json', 'boolean', 'image']).default('text'),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;

// Site Settings Group Schema
export const siteSettingsSchema = z.object({
  site_name: z.string().min(1, 'Site name is required'),
  site_tagline: z.string().optional(),
  site_address: z.string().optional(),
  site_phone: z.string().optional(),
  site_email: z.string().email('Invalid email').optional().or(z.literal('')),
  site_hours: z.string().optional(),
  site_logo: z.number().nullable().optional(),
  site_favicon: z.number().nullable().optional(),
});

export type SiteSettingsFormData = z.infer<typeof siteSettingsSchema>;

// SEO Settings Schema
export const seoSettingsSchema = z.object({
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  seo_keywords: z.string().optional(),
  seo_og_image: z.number().nullable().optional(),
});

export type SeoSettingsFormData = z.infer<typeof seoSettingsSchema>;

// Social Settings Schema
export const socialSettingsSchema = z.object({
  social_facebook: z.string().url('Invalid URL').optional().or(z.literal('')),
  social_instagram: z.string().url('Invalid URL').optional().or(z.literal('')),
  social_twitter: z.string().url('Invalid URL').optional().or(z.literal('')),
  social_tiktok: z.string().url('Invalid URL').optional().or(z.literal('')),
});

export type SocialSettingsFormData = z.infer<typeof socialSettingsSchema>;

// Orders Settings Schema
export const ordersSettingsSchema = z.object({
  orders_enabled: z.boolean().default(true),
  orders_min_amount: z.number().min(0).default(0),
  orders_lead_time: z.number().int().min(0).default(30),
  orders_pickup_enabled: z.boolean().default(true),
  orders_delivery_enabled: z.boolean().default(true),
  orders_dinein_enabled: z.boolean().default(true),
});

export type OrdersSettingsFormData = z.infer<typeof ordersSettingsSchema>;

// Login Schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// User Schema
export const userSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  role: z.string().optional(),
});

export type UserFormData = z.infer<typeof userSchema>;

