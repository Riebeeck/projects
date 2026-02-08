const API_BASE = '/api/v1';

// Dev mode: use a fixed user ID
const DEV_USER_ID = '00000000-0000-0000-0000-000000000001';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...options.headers as Record<string, string>,
  };

  // Add auth header (dev mode uses x-user-id)
  if (!headers['Authorization']) {
    headers['x-user-id'] = DEV_USER_ID;
  }

  // Add content-type for JSON bodies
  if (options.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface Job {
  id: string;
  customer_id: string;
  status: string;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  pickup_unit: string | null;
  item_categories: string[];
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
  requested_window: string | null;
  priced_at: string | null;
  booked_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  photos: JobPhoto[];
}

export interface JobPhoto {
  id: string;
  job_id: string;
  photo_type: string;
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
  labor_time_min: number;
}

export interface CreateJobData {
  pickup_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  pickup_unit?: string;
  item_categories: string[];
  item_description?: string;
  estimated_volume_cuyd?: number;
  estimated_weight_lbs?: number;
  has_stairs?: boolean;
  floor_number?: number;
  carry_distance_ft?: number;
  needs_disassembly?: boolean;
}

export const api = {
  createJob: (data: CreateJobData) =>
    request<Job>('/jobs', { method: 'POST', body: JSON.stringify(data) }),

  listJobs: () => request<Job[]>('/jobs'),

  getJob: (id: string) => request<Job>(`/jobs/${id}`),

  updateJob: (id: string, data: Partial<CreateJobData>) =>
    request<Job>(`/jobs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  cancelJob: (id: string) =>
    request<void>(`/jobs/${id}`, { method: 'DELETE' }),

  priceJob: (id: string) =>
    request<PriceBreakdown>(`/jobs/${id}/price`, { method: 'POST' }),

  bookJob: (id: string, data: { requested_date: string; requested_window: string; payment_method_id: string }) =>
    request<Job>(`/jobs/${id}/book`, { method: 'POST', body: JSON.stringify(data) }),

  uploadPhoto: async (jobId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<JobPhoto>(`/jobs/${jobId}/photos`, {
      method: 'POST',
      body: formData,
      headers: { 'x-user-id': DEV_USER_ID },
    });
  },

  deletePhoto: (jobId: string, photoId: string) =>
    request<void>(`/jobs/${jobId}/photos/${photoId}`, { method: 'DELETE' }),
};

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

// Admin API — requires admin key
function adminRequest<T>(path: string, adminKey: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...options.headers as Record<string, string>,
    'x-admin-key': adminKey,
  };

  if (options.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(`${API_BASE}${path}`, { ...options, headers }).then(async (res) => {
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `Request failed: ${res.status}`);
    }
    if (res.status === 204) return undefined as T;
    return res.json();
  });
}

export interface JobStats {
  counts: Record<string, number>;
  total: number;
}

export const adminApi = {
  listJobs: (adminKey: string) =>
    adminRequest<Job[]>('/admin/jobs', adminKey),

  getStats: (adminKey: string) =>
    adminRequest<JobStats>('/admin/jobs/stats', adminKey),

  completeJob: (id: string, adminKey: string) =>
    adminRequest<Job>(`/admin/jobs/${id}/complete`, adminKey, { method: 'POST' }),

  confirmJob: (id: string, adminKey: string) =>
    adminRequest<Job>(`/admin/jobs/${id}/confirm`, adminKey, { method: 'POST' }),
};
