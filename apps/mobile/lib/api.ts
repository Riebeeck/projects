// In dev, point to local backend. Update for production.
const API_BASE = 'http://localhost:8000/api/v1';
const DEV_USER_ID = '00000000-0000-0000-0000-000000000001';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!headers['Authorization']) {
    headers['x-user-id'] = DEV_USER_ID;
  }

  if (options.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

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
  created_at: string;
  updated_at: string;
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

export interface JobPhoto {
  id: string;
  job_id: string;
  photo_type: string;
  url: string;
  thumbnail_url: string | null;
  created_at: string;
}

export const api = {
  createJob: (data: Record<string, unknown>) =>
    request<Job>('/jobs', { method: 'POST', body: JSON.stringify(data) }),

  listJobs: () => request<Job[]>('/jobs'),

  getJob: (id: string) => request<Job>(`/jobs/${id}`),

  priceJob: (id: string) =>
    request<PriceBreakdown>(`/jobs/${id}/price`, { method: 'POST' }),

  bookJob: (id: string, data: { requested_date: string; requested_window: string; payment_method_id: string }) =>
    request<Job>(`/jobs/${id}/book`, { method: 'POST', body: JSON.stringify(data) }),

  uploadPhoto: async (jobId: string, uri: string) => {
    const formData = new FormData();
    formData.append('file', {
      uri,
      type: 'image/jpeg',
      name: 'photo.jpg',
    } as unknown as Blob);
    return request<JobPhoto>(`/jobs/${jobId}/photos`, {
      method: 'POST',
      body: formData,
      headers: { 'x-user-id': DEV_USER_ID },
    });
  },

  cancelJob: (id: string) =>
    request<void>(`/jobs/${id}`, { method: 'DELETE' }),
};

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
