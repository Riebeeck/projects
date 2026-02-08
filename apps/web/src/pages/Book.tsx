import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api, formatCents } from '../lib/api'
import type { Job } from '../lib/api'

const TIME_WINDOWS = [
  { value: 'morning', label: 'Morning (8am-12pm)' },
  { value: 'afternoon', label: 'Afternoon (12pm-4pm)' },
  { value: 'evening', label: 'Evening (4pm-7pm)' },
]

export default function Book() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<Job | null>(null)
  const [date, setDate] = useState('')
  const [window, setWindow] = useState('morning')
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    api.getJob(id).then(setJob).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  // Set minimum date to tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const handleBook = async () => {
    if (!id || !date) return
    setBooking(true)
    setError('')
    try {
      await api.bookJob(id, {
        requested_date: date,
        requested_window: window,
        payment_method_id: 'pm_test_placeholder', // MVP: skip real Stripe
      })
      navigate(`/jobs/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>
  if (error && !job) return <div className="text-center py-8 text-red-600">{error}</div>
  if (!job) return null

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Book Pickup</h1>
      <p className="text-sm text-gray-600 mb-6">
        {job.pickup_address} &middot;{' '}
        {job.customer_price ? formatCents(job.customer_price) : '--'}
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preferred Date
          </label>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm"
          />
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
                    ? 'border-primary bg-blue-50'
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
        disabled={!date || booking}
        className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50"
      >
        {booking ? 'Booking...' : `Confirm Booking${job.customer_price ? ` — ${formatCents(job.customer_price)}` : ''}`}
      </button>
    </div>
  )
}
