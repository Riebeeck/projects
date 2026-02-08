import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

const CATEGORIES = [
  { value: 'furniture', label: 'Furniture' },
  { value: 'appliances', label: 'Appliances' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'yard_waste', label: 'Yard Waste' },
  { value: 'construction_debris', label: 'Construction Debris' },
  { value: 'mattress', label: 'Mattress' },
  { value: 'general_junk', label: 'General Junk' },
  { value: 'tires', label: 'Tires' },
  { value: 'other', label: 'Other' },
]

export default function NewJob() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [photos, setPhotos] = useState<File[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [unit, setUnit] = useState('')
  const [volume, setVolume] = useState('')
  const [weight, setWeight] = useState('')
  const [hasStairs, setHasStairs] = useState(false)
  const [floor, setFloor] = useState(1)
  const [carryDistance, setCarryDistance] = useState(0)
  const [needsDisassembly, setNeedsDisassembly] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const job = await api.createJob({
        pickup_address: address,
        pickup_unit: unit || undefined,
        item_categories: selectedCategories,
        item_description: description || undefined,
        estimated_volume_cuyd: volume ? parseFloat(volume) : undefined,
        estimated_weight_lbs: weight ? parseFloat(weight) : undefined,
        has_stairs: hasStairs,
        floor_number: floor,
        carry_distance_ft: carryDistance,
        needs_disassembly: needsDisassembly,
      })

      // Upload photos
      for (const photo of photos) {
        await api.uploadPhoto(job.id, photo)
      }

      // Price the job
      await api.priceJob(job.id)

      navigate(`/jobs/${job.id}/price`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Get a Quote</h1>

      {/* Progress indicator */}
      <div className="flex gap-2 mb-8">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded ${
              s <= step ? 'bg-primary' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Step 1: Photos */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Upload Photos</h2>
          <p className="text-sm text-gray-600 mb-4">
            Take photos of the items you want removed (up to 10)
          </p>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) {
                setPhotos((prev) => [...prev, ...Array.from(e.target.files!)])
              }
            }}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark"
          />
          {photos.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {photos.map((file, i) => (
                <div key={i} className="relative">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Photo ${i + 1}`}
                    className="w-full h-24 object-cover rounded"
                  />
                  <button
                    onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setStep(2)}
            className="mt-6 w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark"
          >
            Next
          </button>
        </div>
      )}

      {/* Step 2: Item Categories */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">What are you removing?</h2>
          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => toggleCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  selectedCategories.includes(cat.value)
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <textarea
            placeholder="Describe the items (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-4"
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Volume (cu yd)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.1"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                placeholder="e.g. 2.0"
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Weight (lbs)
              </label>
              <input
                type="number"
                step="10"
                min="1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 200"
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-2 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={selectedCategories.length === 0}
              className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Address */}
      {step === 3 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Pickup Address</h2>
          <input
            type="text"
            placeholder="Street address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-3"
          />
          <input
            type="text"
            placeholder="Apt / Unit (optional)"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-6"
          />
          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-2 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              disabled={!address}
              className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Access Details */}
      {step === 4 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Access Details</h2>
          <div className="space-y-4 mb-6">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={hasStairs}
                onChange={(e) => setHasStairs(e.target.checked)}
                className="w-4 h-4 text-primary"
              />
              <span className="text-sm">Items require stairs</span>
            </label>
            {hasStairs && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  What floor?
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={floor}
                  onChange={(e) => setFloor(parseInt(e.target.value) || 1)}
                  className="w-32 border border-gray-300 rounded-lg p-2 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Distance from items to where truck can park (ft)
              </label>
              <input
                type="number"
                min={0}
                step={10}
                value={carryDistance}
                onChange={(e) => setCarryDistance(parseInt(e.target.value) || 0)}
                className="w-32 border border-gray-300 rounded-lg p-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={needsDisassembly}
                onChange={(e) => setNeedsDisassembly(e.target.checked)}
                className="w-4 h-4 text-primary"
              />
              <span className="text-sm">Items need disassembly</span>
            </label>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(3)}
              className="flex-1 py-2 rounded-lg font-medium border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50"
            >
              {loading ? 'Calculating...' : 'Get Price'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
