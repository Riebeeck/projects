import type { JobStatus, ItemCategory, TimeWindow } from "../constants/index.js";

export interface User {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  customer_id: string;
  status: JobStatus;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  pickup_unit: string | null;
  item_categories: ItemCategory[];
  item_description: string | null;
  estimated_volume_cuyd: number | null;
  estimated_weight_lbs: number | null;
  has_stairs: boolean;
  floor_number: number;
  carry_distance_ft: number;
  needs_disassembly: boolean;
  base_labor_charge: number | null;
  volume_charge: number | null;
  weight_charge: number | null;
  distance_charge: number | null;
  access_surcharge: number | null;
  platform_fee: number | null;
  disposal_cost: number | null;
  customer_price: number | null;
  requested_date: string | null;
  requested_window: TimeWindow | null;
  priced_at: string | null;
  booked_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  photos?: JobPhoto[];
}

export interface JobPhoto {
  id: string;
  job_id: string;
  photo_type: "pre_job" | "post_job";
  url: string;
  thumbnail_url: string | null;
  created_at: string;
}

export interface PriceBreakdown {
  base_labor_charge: number;
  volume_charge: number;
  weight_charge: number;
  distance_charge: number;
  access_surcharge: number;
  platform_fee: number;
  disposal_cost: number;
  customer_price: number;
}

export interface Payment {
  id: string;
  job_id: string;
  stripe_payment_intent: string | null;
  amount: number;
  status: string;
  created_at: string;
}

export interface CreateJobRequest {
  pickup_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  pickup_unit?: string;
  item_categories: ItemCategory[];
  item_description?: string;
  estimated_volume_cuyd?: number;
  estimated_weight_lbs?: number;
  has_stairs?: boolean;
  floor_number?: number;
  carry_distance_ft?: number;
  needs_disassembly?: boolean;
}

export interface BookJobRequest {
  requested_date: string;
  requested_window: TimeWindow;
  payment_method_id: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: string | null;
}
