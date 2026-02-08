import { useState, useEffect, useCallback } from 'react'
import { adminApi, formatCents } from '../../lib/api'
import type { Job, JobStats } from '../../lib/api'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
  priced: { label: 'Priced', color: 'bg-blue-100 text-blue-700' },
  booked: { label: 'Booked', color: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', color: 'bg-purple-100 text-purple-700' },
  confirmed: { label: 'Confirmed', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
}

const STATUS_TABS = ['all', 'booked', 'completed', 'confirmed'] as const

function getAdminKey(): string {
  return localStorage.getItem('haulaway_admin_key') || ''
}

export default function AdminJobs() {
  const [adminKey, setAdminKey] = useState(getAdminKey)
  const [keyInput, setKeyInput] = useState('')
  const [jobs, setJobs] = useState<Job[]>([])
  const [stats, setStats] = useState<JobStats | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!adminKey) return
    setLoading(true)
    setError('')
    try {
      const [jobList, jobStats] = await Promise.all([
        adminApi.listJobs(adminKey),
        adminApi.getStats(adminKey),
      ])
      setJobs(jobList)
      setStats(jobStats)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load')
      if (err instanceof Error && err.message.includes('Invalid admin key')) {
        localStorage.removeItem('haulaway_admin_key')
        setAdminKey('')
      }
    } finally {
      setLoading(false)
    }
  }, [adminKey])

  useEffect(() => { loadData() }, [loadData])

  const handleLogin = () => {
    if (!keyInput.trim()) return
    localStorage.setItem('haulaway_admin_key', keyInput.trim())
    setAdminKey(keyInput.trim())
    setKeyInput('')
  }

  const handleComplete = async (id: string) => {
    setActionLoading(id)
    try {
      await adminApi.completeJob(id, adminKey)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  const handleConfirm = async (id: string) => {
    setActionLoading(id)
    try {
      await adminApi.confirmJob(id, adminKey)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  // Admin key gate
  if (!adminKey) {
    return (
      <div className="max-w-sm mx-auto text-center py-16">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Access</h1>
        <p className="text-gray-600 mb-6 text-sm">Enter your admin API key to continue</p>
        <input
          type="password"
          placeholder="Admin API key"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-3"
        />
        <button
          onClick={handleLogin}
          className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark"
        >
          Login
        </button>
      </div>
    )
  }

  const filteredJobs = filter === 'all'
    ? jobs
    : jobs.filter((j) => j.status === filter)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin: Jobs</h1>
        <div className="flex gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          <button
            onClick={() => { localStorage.removeItem('haulaway_admin_key'); setAdminKey('') }}
            className="px-3 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {Object.entries(stats.counts).map(([status, count]) => {
            const cfg = STATUS_CONFIG[status]
            return (
              <div key={status} className="bg-white rounded-lg shadow-sm p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className={`text-xs font-medium ${cfg?.color.split(' ')[1] || 'text-gray-600'}`}>
                  {cfg?.label || status}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              filter === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab !== 'all' && stats?.counts[tab] ? ` (${stats.counts[tab]})` : ''}
          </button>
        ))}
      </div>

      {/* Jobs table */}
      {loading && jobs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Loading...</div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No jobs found</div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Address</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Categories</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredJobs.map((job) => {
                const statusInfo = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft
                return (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-[200px]">
                        {job.pickup_address}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {job.item_categories.slice(0, 2).map((cat) => (
                          <span key={cat} className="text-xs text-gray-500">
                            {cat.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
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
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        {job.status === 'booked' && (
                          <button
                            onClick={() => handleComplete(job.id)}
                            disabled={actionLoading === job.id}
                            className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:opacity-50"
                          >
                            {actionLoading === job.id ? '...' : 'Complete'}
                          </button>
                        )}
                        {job.status === 'completed' && (
                          <button
                            onClick={() => handleConfirm(job.id)}
                            disabled={actionLoading === job.id}
                            className="px-2 py-1 text-xs font-medium bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 disabled:opacity-50"
                          >
                            {actionLoading === job.id ? '...' : 'Confirm'}
                          </button>
                        )}
                      </div>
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
