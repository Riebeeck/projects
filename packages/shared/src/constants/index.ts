export const JOB_STATUSES = [
  "draft",
  "priced",
  "booked",
  "cancelled",
  "completed",
  "confirmed",
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export const ITEM_CATEGORIES = [
  "furniture",
  "appliances",
  "electronics",
  "yard_waste",
  "construction_debris",
  "mattress",
  "general_junk",
  "tires",
  "other",
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  furniture: "Furniture",
  appliances: "Appliances",
  electronics: "Electronics",
  yard_waste: "Yard Waste",
  construction_debris: "Construction Debris",
  mattress: "Mattress",
  general_junk: "General Junk",
  tires: "Tires",
  other: "Other",
};

export const TIME_WINDOWS = [
  "morning",
  "afternoon",
  "evening",
] as const;

export type TimeWindow = (typeof TIME_WINDOWS)[number];

export const TIME_WINDOW_LABELS: Record<TimeWindow, string> = {
  morning: "Morning (8am–12pm)",
  afternoon: "Afternoon (12pm–4pm)",
  evening: "Evening (4pm–7pm)",
};

export const PRICING_LABELS: Record<string, string> = {
  base_labor_charge: "Labor",
  volume_charge: "Volume",
  weight_charge: "Weight",
  distance_charge: "Distance",
  access_surcharge: "Access Surcharge",
  platform_fee: "Service Fee",
  disposal_cost: "Disposal",
};
