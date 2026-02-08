import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-navy mb-4">
        Junk removal, simplified
      </h1>
      <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
        Upload photos of your items, get an instant price, and book a pickup.
        Available as soon as tomorrow.
      </p>
      <Link
        to="/jobs/new"
        className="inline-block bg-primary text-white font-semibold px-8 py-3 rounded-lg hover:bg-primary-dark transition-colors shadow-sm"
      >
        Get a Quote
      </Link>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left max-w-3xl mx-auto">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold mb-3">1</div>
          <h3 className="font-semibold text-gray-900 mb-1">Upload Photos</h3>
          <p className="text-sm text-gray-600">
            Snap photos of the items you want removed
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold mb-3">2</div>
          <h3 className="font-semibold text-gray-900 mb-1">Get Your Price</h3>
          <p className="text-sm text-gray-600">
            See a transparent breakdown — no surprises
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold mb-3">3</div>
          <h3 className="font-semibold text-gray-900 mb-1">Book & Relax</h3>
          <p className="text-sm text-gray-600">
            Pick a time and we handle the rest
          </p>
        </div>
      </div>
    </div>
  )
}
