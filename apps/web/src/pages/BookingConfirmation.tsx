import { Link, useParams } from 'react-router-dom'
import { useJob } from '../lib/hooks'
import { formatCents } from '../lib/api'

const WINDOW_LABELS: Record<string, string> = {
  morning: 'Morning (8am-12pm)',
  afternoon: 'Afternoon (12pm-4pm)',
  evening: 'Evening (4pm-7pm)',
}

export default function BookingConfirmation() {
  const { id } = useParams<{ id: string }>()
  const { data: job } = useJob(id)

  return (
    <div className="max-w-md mx-auto text-center py-8">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-2xl font-bold text-navy mb-2">Booking Confirmed!</h1>
      <p className="text-gray-600 mb-8">
        Your pickup has been scheduled. We'll send you updates as things progress.
      </p>

      {job && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 text-left">
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Address</p>
              <p className="font-medium text-gray-900">{job.pickup_address}</p>
            </div>
            {job.requested_date && (
              <div>
                <p className="text-sm text-gray-500">Scheduled</p>
                <p className="font-medium text-gray-900">
                  {new Date(job.requested_date + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                  {job.requested_window && (
                    <span className="text-gray-600">
                      {' '}&middot; {WINDOW_LABELS[job.requested_window] || job.requested_window}
                    </span>
                  )}
                </p>
              </div>
            )}
            {job.customer_price && (
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-xl font-bold text-primary">
                  {formatCents(job.customer_price)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          to={`/jobs/${id}`}
          className="flex-1 text-center py-2.5 rounded-lg font-semibold border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          View Job Details
        </Link>
        <Link
          to="/jobs"
          className="flex-1 text-center bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm"
        >
          My Jobs
        </Link>
      </div>
    </div>
  )
}
