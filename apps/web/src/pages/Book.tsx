import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useJob, useBookJob } from '../lib/hooks'
import { formatCents } from '../lib/api'
import { BookPageSkeleton } from '../components/Skeleton'

const TIME_WINDOWS = [
  { value: 'morning', label: 'Morning (8am-12pm)' },
  { value: 'afternoon', label: 'Afternoon (12pm-4pm)' },
  { value: 'evening', label: 'Evening (4pm-7pm)' },
]

export default function Book() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: job, isLoading, error: loadError } = useJob(id)
  const bookMutation = useBookJob()
  const [date, setDate] = useState('')
  const [window, setWindow] = useState('morning')
  const [dateError, setDateError] = useState('')

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const handleBook = async () => {
    if (!id) return
    if (!date) {
      setDateError('Please select a pickup date')
      return
    }
    setDateError('')
    bookMutation.mutate(
      {
        id,
        requested_date: date,
        requested_window: window,
        payment_method_id: 'pm_test_placeholder',
      },
      {
        onSuccess: () => navigate(`/jobs/${id}/confirmed`),
      }
    )
  }

  if (isLoading) return <BookPageSkeleton />
  if (loadError && !job) return <div className="text-center py-8 text-red-600">{loadError.message}</div>
  if (!job) return null

  return (
    <div className="max-w-md mx-auto">
      <Link to={`/jobs/${id}/price`} className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block">&larr; Back to price</Link>
      <h1 className="text-2xl font-bold text-navy mb-2">Book Pickup</h1>
      <p className="text-sm text-gray-600 mb-6">
        {job.pickup_address} &middot;{' '}
        {job.customer_price ? formatCents(job.customer_price) : '--'}
      </p>

      {bookMutation.error && (
        <div className="bg-red-50 border border-error/20 text-error px-4 py-3 rounded mb-4 text-sm">
          {bookMutation.error.message}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preferred Date
          </label>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => { setDate(e.target.value); setDateError('') }}
            className={`w-full px-4 py-2.5 rounded-lg border text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm ${dateError ? 'border-2 border-error' : 'border-gray-200'}`}
          />
          {dateError && <p className="text-error text-xs mt-1">{dateError}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Time Window
          </label>
          <div className="space-y-2">
            {TIME_WINDOWS.map((tw) => (
              <label
                key={tw.value}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  window === tw.value
                    ? 'border-primary bg-primary-light'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="window"
                  value={tw.value}
                  checked={window === tw.value}
                  onChange={() => setWindow(tw.value)}
                  className="text-primary"
                />
                <span className="text-sm">{tw.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* MVP: placeholder for Stripe payment */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-dashed border-gray-300">
        <p className="text-sm text-gray-500 text-center">
          Payment integration (Stripe) — coming soon.
          <br />
          Test mode: booking proceeds without payment.
        </p>
      </div>

      <button
        onClick={handleBook}
        disabled={bookMutation.isPending}
        className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm disabled:opacity-50"
      >
        {bookMutation.isPending ? 'Booking...' : `Confirm Booking${job.customer_price ? ` — ${formatCents(job.customer_price)}` : ''}`}
      </button>
    </div>
  )
}
