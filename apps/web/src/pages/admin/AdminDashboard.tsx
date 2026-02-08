import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, formatCents } from '../../lib/api'
import type { Job, JobStats } from '../../lib/api'
import { STATUS_CONFIG } from '../../lib/constants'

export default function AdminDashboard() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [stats, setStats] = useState<JobStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [jobList, jobStats] = await Promise.all([
        adminApi.listJobs(),
        adminApi.getStats(),
      ])
      setJobs(jobList)
      setStats(jobStats)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const recentJobs = jobs.slice(0, 5)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
        <button
          onClick={loadData}
          disabled={loading}
          className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-error/20 text-error px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <p className="text-xs text-gray-500 font-medium">Total Jobs</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
          </div>
          {Object.entries(stats.counts).map(([status, count]) => {
            const cfg = STATUS_CONFIG[status]
            if (!cfg) return null
            return (
              <div key={status} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <p className="text-xs text-gray-500 font-medium">{cfg.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{count}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Recent jobs */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Recent Jobs</h2>
        <Link
          to="/admin/jobs"
          className="text-sm font-medium text-primary hover:text-primary-dark"
        >
          View all
        </Link>
      </div>

      {loading && jobs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : recentJobs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No jobs yet</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Address</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentJobs.map((job) => {
                const statusInfo = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft
                return (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-[250px]">
                        {job.pickup_address}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {job.requested_date
                        ? new Date(job.requested_date + 'T00:00:00').toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {job.customer_price ? formatCents(job.customer_price) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
