import { useParams, Link } from 'react-router-dom'
import { useJob } from '../lib/hooks'
import { formatCents } from '../lib/api'
import { PriceBreakdownSkeleton } from '../components/Skeleton'

const PRICE_LABELS: Record<string, string> = {
  base_labor_charge: 'Labor',
  volume_charge: 'Volume',
  weight_charge: 'Weight',
  distance_charge: 'Distance',
  access_surcharge: 'Access Surcharge',
  platform_fee: 'Service Fee',
  disposal_cost: 'Disposal',
}

const CATEGORY_LABELS: Record<string, string> = {
  furniture: 'Furniture',
  appliances: 'Appliances',
  electronics: 'Electronics',
  yard_waste: 'Yard Waste',
  construction_debris: 'Construction Debris',
  mattress: 'Mattress',
  general_junk: 'General Junk',
  tires: 'Tires',
  other: 'Other',
}

export default function Price() {
  const { id } = useParams<{ id: string }>()
  const { data: job, isLoading, error } = useJob(id)

  if (isLoading) return <PriceBreakdownSkeleton />
  if (error) return <div className="text-center py-8 text-red-600">{error.message}</div>
  if (!job) return null

  const priceFields = [
    'base_labor_charge',
    'volume_charge',
    'weight_charge',
    'distance_charge',
    'access_surcharge',
    'platform_fee',
    'disposal_cost',
  ] as const

  return (
    <div className="max-w-md mx-auto">
      <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block">&larr; Back</Link>
      <h1 className="text-2xl font-bold text-navy mb-2">Your Price</h1>
      <p className="text-sm text-gray-600 mb-6">
        {job.pickup_address}
      </p>

      {/* Item summary */}
      <div className="bg-gray-50 rounded-xl p-4 mb-4">
        <div className="flex flex-wrap gap-1 mb-2">
          {job.item_categories.map((cat) => (
            <span key={cat} className="bg-white text-gray-700 px-2 py-0.5 rounded text-xs border border-gray-200">
              {CATEGORY_LABELS[cat] || cat.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
        {job.item_description && (
          <p className="text-sm text-gray-600 mb-2">{job.item_description}</p>
        )}
        <div className="flex gap-4 text-xs text-gray-500">
          {job.estimated_volume_cuyd && <span>{job.estimated_volume_cuyd} cu yd</span>}
          {job.estimated_weight_lbs && <span>{job.estimated_weight_lbs} lbs</span>}
          {job.has_stairs && <span>Stairs (floor {job.floor_number})</span>}
          {job.needs_disassembly && <span>Disassembly needed</span>}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="space-y-3">
          {priceFields.map((field) => {
            const value = job[field]
            if (!value) return null
            return (
              <div key={field} className="flex justify-between text-sm">
                <span className="text-gray-600">{PRICE_LABELS[field]}</span>
                <span className="text-gray-900 font-mono font-medium">
                  {formatCents(value)}
                </span>
              </div>
            )
          })}
        </div>
        <div className="border-t-2 border-gray-800 mt-4 pt-4 flex justify-between">
          <span className="text-lg font-semibold text-gray-900">Total</span>
          <span className="font-mono font-bold text-xl text-gray-800">
            {job.customer_price ? formatCents(job.customer_price) : '--'}
          </span>
        </div>
      </div>

      <Link
        to={`/jobs/${job.id}/book`}
        className="block w-full bg-primary text-white text-center py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm"
      >
        Book Now
      </Link>
      <Link
        to="/"
        className="block w-full text-center py-3 text-sm text-gray-500 hover:text-gray-700 mt-2"
      >
        Cancel
      </Link>
    </div>
  )
}
