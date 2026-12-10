export const ResultCardSkeleton = () => (
  <div className="flex flex-col gap-3 rounded-md border border-outline-variant bg-surface p-gutter-lg">
    <div className="flex items-center gap-2">
      <div className="skeleton h-5 w-16 rounded-full" />
      <div className="skeleton h-4 w-36" />
    </div>
    <div className="skeleton h-5 w-4/5" />
    <div className="flex flex-col gap-2">
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-3/4" />
    </div>
  </div>
)

export const ResultsListSkeleton = ({ count = 5 }) => (
  <div className="grid grid-cols-1 gap-gutter-md">
    {Array.from({ length: count }).map((_, index) => (
      <ResultCardSkeleton key={index} />
    ))}
  </div>
)

export const RowSkeleton = ({ count = 4 }) => (
  <div className="flex flex-col gap-3">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-gutter-lg">
        <div className="flex flex-1 flex-col gap-2">
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-1/3" />
        </div>
        <div className="skeleton h-8 w-24 rounded-sm" />
      </div>
    ))}
  </div>
)
