function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
  )
}

export function PriceBreakdownSkeleton() {
  return (
    <div className="max-w-md mx-auto">
      <Skeleton className="h-8 w-40 mb-2" />
      <Skeleton className="h-4 w-60 mb-6" />
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-20" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  )
}

export function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Skeleton className="h-5 w-48 mb-2" />
          <Skeleton className="h-3 w-32 mb-1" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="text-right ml-4">
          <Skeleton className="h-5 w-16 rounded-full mb-1" />
          <Skeleton className="h-4 w-14" />
        </div>
      </div>
    </div>
  )
}

export function JobDetailSkeleton() {
  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4">
            <Skeleton className="h-3 w-20 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function BookPageSkeleton() {
  return (
    <div className="max-w-md mx-auto">
      <Skeleton className="h-8 w-36 mb-2" />
      <Skeleton className="h-4 w-56 mb-6" />
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <Skeleton className="h-4 w-28 mb-2" />
        <Skeleton className="h-10 w-full mb-4" />
        <Skeleton className="h-4 w-24 mb-2" />
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Skeleton
