import { Link } from 'react-router-dom'
import { useJobs } from '../lib/hooks'
import { formatCents } from '../lib/api'
import { JobCardSkeleton } from '../components/Skeleton'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
  priced: { label: 'Priced', color: 'bg-blue-100 text-blue-700' },
  booked: { label: 'Booked', color: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', color: 'bg-purple-100 text-purple-700' },
  confirmed: { label: 'Confirmed', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
}

export default function MyJobs() {
  const { data: jobs, isLoading, error, refetch, isFetching } = useJobs()

  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Jobs</h1>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (error) return <div className="text-center py-8 text-red-600">{error.message}</div>

  if (!jobs || jobs.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No jobs yet</h2>
        <p className="text-gray-600 mb-6">Get started by requesting a quote</p>
        <Link
          to="/jobs/new"
          className="inline-block bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-dark"
        >
          Get a Quote
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Jobs</h1>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link
            to="/jobs/new"
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark"
          >
            New Job
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {jobs.map((job) => {
          const statusInfo = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft
          return (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="block bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {job.pickup_address}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {job.item_categories.slice(0, 3).map((cat) => (
                      <span
                        key={cat}
                        className="text-xs text-gray-500"
                      >
                        {cat.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(job.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                    {statusInfo.label}
                  </span>
                  {job.customer_price && (
                    <p className="text-sm font-semibold text-gray-900 mt-1">
                      {formatCents(job.customer_price)}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
