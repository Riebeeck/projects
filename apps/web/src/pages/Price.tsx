import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api, formatCents } from '../lib/api'
import type { Job } from '../lib/api'

const PRICE_LABELS: Record<string, string> = {
  base_labor_charge: 'Labor',
  volume_charge: 'Volume',
  weight_charge: 'Weight',
  distance_charge: 'Distance',
  access_surcharge: 'Access Surcharge',
  platform_fee: 'Service Fee',
  disposal_cost: 'Disposal',
}

export default function Price() {
  const { id } = useParams<{ id: string }>()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    api.getJob(id).then(setJob).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>
  if (error) return <div className="text-center py-8 text-red-600">{error}</div>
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
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Price</h1>
      <p className="text-sm text-gray-600 mb-6">
        {job.pickup_address}
      </p>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="space-y-3">
          {priceFields.map((field) => {
            const value = job[field]
            if (!value) return null
            return (
              <div key={field} className="flex justify-between text-sm">
                <span className="text-gray-600">{PRICE_LABELS[field]}</span>
                <span className="text-gray-900 font-medium">
                  {formatCents(value)}
                </span>
              </div>
            )
          })}
        </div>
        <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between">
          <span className="text-lg font-semibold text-gray-900">Total</span>
          <span className="text-lg font-bold text-primary">
            {job.customer_price ? formatCents(job.customer_price) : '--'}
          </span>
        </div>
      </div>

      <Link
        to={`/jobs/${job.id}/book`}
        className="block w-full bg-primary text-white text-center py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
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
