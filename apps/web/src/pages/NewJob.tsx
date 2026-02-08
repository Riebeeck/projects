import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useCreateJob, usePriceJob, useUploadPhoto } from '../lib/hooks'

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

// Step-level validation schemas
const step2Schema = z.object({
  item_categories: z.array(z.string()).min(1, 'Select at least one item category'),
  estimated_volume_cuyd: z.union([z.number().min(0.1, 'Volume must be at least 0.1 cu yd').max(100, 'Volume must be under 100 cu yd'), z.nan()]).optional(),
  estimated_weight_lbs: z.union([z.number().min(1, 'Weight must be at least 1 lb').max(10000, 'Weight must be under 10,000 lbs'), z.nan()]).optional(),
})

const step3Schema = z.object({
  pickup_address: z.string().min(1, 'Pickup address is required'),
})

type FieldErrors = Record<string, string>

export default function NewJob() {
  const navigate = useNavigate()
  const createJob = useCreateJob()
  const priceJob = usePriceJob()
  const uploadPhoto = useUploadPhoto()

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const isSubmitting = createJob.isPending || priceJob.isPending || uploadPhoto.isPending

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
    setFieldErrors((prev) => ({ ...prev, item_categories: '' }))
  }

  const validateStep2 = (): boolean => {
    const result = step2Schema.safeParse({
      item_categories: selectedCategories,
      estimated_volume_cuyd: volume ? parseFloat(volume) : undefined,
      estimated_weight_lbs: weight ? parseFloat(weight) : undefined,
    })
    if (!result.success) {
      const errors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0]?.toString() || 'form'
        errors[key] = issue.message
      }
      setFieldErrors(errors)
      return false
    }
    setFieldErrors({})
    return true
  }

  const validateStep3 = (): boolean => {
    const result = step3Schema.safeParse({ pickup_address: address })
    if (!result.success) {
      const errors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0]?.toString() || 'form'
        errors[key] = issue.message
      }
      setFieldErrors(errors)
      return false
    }
    setFieldErrors({})
    return true
  }

  const handleSubmit = async () => {
    try {
      const job = await createJob.mutateAsync({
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

      for (const photo of photos) {
        await uploadPhoto.mutateAsync({ jobId: job.id, file: photo })
      }

      await priceJob.mutateAsync(job.id)
      navigate(`/jobs/${job.id}/price`)
    } catch {
      // Error is shown via mutation.error
    }
  }

  const mutationError = createJob.error || priceJob.error || uploadPhoto.error

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-navy mb-6">Get a Quote</h1>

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

      {mutationError && (
        <div className="bg-red-50 border border-error/20 text-error px-4 py-3 rounded mb-4">
          {mutationError.message}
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
            className="mt-6 w-full bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm"
          >
            Next
          </button>
        </div>
      )}

      {/* Step 2: Item Categories + Estimates */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">What are you removing?</h2>
          <div className="flex flex-wrap gap-2 mb-2">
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
          {fieldErrors.item_categories && (
            <p className="text-error text-xs mb-4">{fieldErrors.item_categories}</p>
          )}

          <textarea
            placeholder="Describe the items (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm mb-4 mt-4"
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4 mb-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Volume (cu yd)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.1"
                value={volume}
                onChange={(e) => { setVolume(e.target.value); setFieldErrors((prev) => ({ ...prev, estimated_volume_cuyd: '' })) }}
                placeholder="e.g. 2.0"
                className={`w-full px-4 py-2.5 rounded-lg border text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm ${fieldErrors.estimated_volume_cuyd ? 'border-2 border-error' : 'border-gray-200'}`}
              />
              {fieldErrors.estimated_volume_cuyd && (
                <p className="text-error text-xs mt-1">{fieldErrors.estimated_volume_cuyd}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">A pickup truck load is ~2-3 cu yd</p>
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
                onChange={(e) => { setWeight(e.target.value); setFieldErrors((prev) => ({ ...prev, estimated_weight_lbs: '' })) }}
                placeholder="e.g. 200"
                className={`w-full px-4 py-2.5 rounded-lg border text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm ${fieldErrors.estimated_weight_lbs ? 'border-2 border-error' : 'border-gray-200'}`}
              />
              {fieldErrors.estimated_weight_lbs && (
                <p className="text-error text-xs mt-1">{fieldErrors.estimated_weight_lbs}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">A couch weighs ~100-150 lbs</p>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-2.5 rounded-lg font-semibold border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => { if (validateStep2()) setStep(3) }}
              className="flex-1 bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm disabled:opacity-50"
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
            onChange={(e) => { setAddress(e.target.value); setFieldErrors((prev) => ({ ...prev, pickup_address: '' })) }}
            className={`w-full px-4 py-2.5 rounded-lg border text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm mb-1 ${fieldErrors.pickup_address ? 'border-2 border-error' : 'border-gray-200'}`}
          />
          {fieldErrors.pickup_address && (
            <p className="text-error text-xs mb-2">{fieldErrors.pickup_address}</p>
          )}
          <input
            type="text"
            placeholder="Apt / Unit (optional)"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm mb-6 mt-3"
          />
          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-2.5 rounded-lg font-semibold border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => { if (validateStep3()) setStep(4) }}
              className="flex-1 bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm disabled:opacity-50"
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
                  className="w-32 px-4 py-2.5 rounded-lg border border-gray-200 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow bg-white text-sm"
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
              <p className="text-xs text-gray-400 mt-1">0 if the truck can park right next to the items</p>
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
              className="flex-1 py-2.5 rounded-lg font-semibold border-2 border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Calculating...' : 'Get Price'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
