import { z } from 'zod';

// Menu Category Schema
export const menuCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type MenuCategoryFormData = z.infer<typeof menuCategorySchema>;

// Menu Item Schema
export const menuItemSchema = z.object({
  category_id: z.number().int().min(1, 'Category is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  is_special: z.boolean().default(false),
  is_active: z.boolean().default(true),
  image_id: z.number().int().nullable(),
  order: z.number().int().min(0).default(0),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;

// Specialty Schema
export const specialtySchema = z.object({
  title: z.string().min(1, 'Title is required'),
  excerpt: z.string().optional(),
  description: z.string().optional(),
  image_id: z.number().int().nullable(),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type SpecialtyFormData = z.infer<typeof specialtySchema>;

// Gallery Item Schema
export const galleryItemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  caption: z.string().optional(),
  image_id: z.number().int().min(1, 'Image is required'),
  is_active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export type GalleryItemFormData = z.infer<typeof galleryItemSchema>;

// Media Schema
export const mediaSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  alt: z.string().optional(),
});

export type MediaFormData = z.infer<typeof mediaSchema>;

// Order Schema
export const orderSchema = z.object({
  customer_name: z.string().min(1, 'Customer name is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  order_type: z.enum(['pickup', 'delivery', 'dinein'], {
    required_error: 'Order type is required',
  }),
  status: z.enum([
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'completed',
    'cancelled',
  ]),
  scheduled_at: z.string().optional(),
  note: z.string().optional(),
  total: z.number().min(0),
});

export type OrderFormData = z.infer<typeof orderSchema>;

// Message Schema
export const messageSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Subject is required'),
  message: z.string().min(1, 'Message is required'),
});

export type MessageFormData = z.infer<typeof messageSchema>;

// Settings Schema
export const settingsSchema = z.object({
  value: z.string().min(1, 'Value is required'),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;

// User Schema
export const userSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  role: z.string().optional(),
});

export type UserFormData = z.infer<typeof userSchema>;

