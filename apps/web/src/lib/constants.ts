export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
  priced: { label: 'Priced', color: 'bg-blue-50 text-info' },
  booked: { label: 'Booked', color: 'bg-primary-light text-primary' },
  completed: { label: 'Completed', color: 'bg-emerald-50 text-success' },
  confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500' },
}
