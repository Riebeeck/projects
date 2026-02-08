import { z } from "zod";
import { ITEM_CATEGORIES, TIME_WINDOWS } from "../constants/index.js";

export const createJobSchema = z.object({
  pickup_address: z.string().min(1, "Pickup address is required"),
  pickup_lat: z.number().min(-90).max(90).optional(),
  pickup_lng: z.number().min(-180).max(180).optional(),
  pickup_unit: z.string().max(50).optional(),
  item_categories: z
    .array(z.enum(ITEM_CATEGORIES))
    .min(1, "Select at least one item category"),
  item_description: z.string().max(2000).optional(),
  estimated_volume_cuyd: z.number().min(0.1).max(100).optional(),
  estimated_weight_lbs: z.number().min(1).max(10000).optional(),
  has_stairs: z.boolean().default(false),
  floor_number: z.number().int().min(1).max(50).default(1),
  carry_distance_ft: z.number().int().min(0).max(1000).default(0),
  needs_disassembly: z.boolean().default(false),
});

export const bookJobSchema = z.object({
  requested_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  requested_window: z.enum(TIME_WINDOWS),
  payment_method_id: z.string().min(1, "Payment method is required"),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type BookJobInput = z.infer<typeof bookJobSchema>;
