import { Routes, Route, Link, useLocation } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import NewJob from './pages/NewJob'
import Price from './pages/Price'
import Book from './pages/Book'
import BookingConfirmation from './pages/BookingConfirmation'
import JobStatus from './pages/JobStatus'
import MyJobs from './pages/MyJobs'
import DesignSystem from './pages/DesignSystem'
import AdminLayout from './layouts/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminJobs from './pages/admin/AdminJobs'

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/jobs', label: 'My Jobs' },
]

function App() {
  const location = useLocation()

  // Admin routes get their own layout (sidebar, no header)
  if (location.pathname.startsWith('/admin')) {
    return (
      <ErrorBoundary>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="jobs" element={<AdminJobs />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-baseline gap-0.5">
            <span className="text-xl font-bold text-primary">trash</span>
            <span className="text-xl font-bold text-navy">dash</span>
          </Link>
          <nav className="flex gap-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium ${
                  location.pathname === item.path
                    ? 'text-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/admin"
              className="text-sm font-medium text-gray-400 hover:text-gray-600"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs/new" element={<NewJob />} />
            <Route path="/jobs/:id/price" element={<Price />} />
            <Route path="/jobs/:id/book" element={<Book />} />
            <Route path="/jobs/:id/confirmed" element={<BookingConfirmation />} />
            <Route path="/jobs/:id" element={<JobStatus />} />
            <Route path="/jobs" element={<MyJobs />} />
            <Route path="/design-system" element={<DesignSystem />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default App
