import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api, formatCents } from '../lib/api'
import type { Job } from '../lib/api'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
  priced: { label: 'Priced', color: 'bg-blue-100 text-blue-700' },
  booked: { label: 'Booked', color: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', color: 'bg-purple-100 text-purple-700' },
  confirmed: { label: 'Confirmed', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
}

export default function JobStatus() {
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

  const statusInfo = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Job Details</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
          {statusInfo.label}
        </span>
      </div>

      <div className="bg-white rounded-lg shadow-sm divide-y divide-gray-100">
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Pickup Address</h3>
          <p className="text-gray-900">{job.pickup_address}</p>
          {job.pickup_unit && (
            <p className="text-sm text-gray-600">Unit {job.pickup_unit}</p>
          )}
        </div>

        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Items</h3>
          <div className="flex flex-wrap gap-1">
            {job.item_categories.map((cat) => (
              <span
                key={cat}
                className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs"
              >
                {cat.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
          {job.item_description && (
            <p className="text-sm text-gray-600 mt-2">{job.item_description}</p>
          )}
        </div>

        {job.requested_date && (
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Scheduled</h3>
            <p className="text-gray-900">
              {new Date(job.requested_date + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
              {job.requested_window && (
                <span className="text-gray-600">
                  {' '}
                  &middot;{' '}
                  {job.requested_window.charAt(0).toUpperCase() + job.requested_window.slice(1)}
                </span>
              )}
            </p>
          </div>
        )}

        {job.customer_price && (
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-1">Total Price</h3>
            <p className="text-xl font-bold text-primary">
              {formatCents(job.customer_price)}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <Link
          to="/jobs"
          className="flex-1 text-center py-2 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          My Jobs
        </Link>
        {job.status === 'priced' && (
          <Link
            to={`/jobs/${job.id}/book`}
            className="flex-1 text-center bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark"
          >
            Book Now
          </Link>
        )}
      </div>
    </div>
  )
}
