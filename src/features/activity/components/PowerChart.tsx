type PowerChartProps = {
  powerData: any[] | undefined
  isLoading: boolean
}

export default function PowerChart({ powerData, isLoading }: PowerChartProps) {
  // 1. Handle the loading state locally
  if (isLoading) {
    return (
      <div className="border rounded-xl p-4 bg-white shadow-sm h-64 flex flex-col gap-4">
        {/* Title skeleton */}
        <div className="w-32 h-6 bg-slate-200 animate-pulse rounded"></div>
        {/* Chart body skeleton */}
        <div className="w-full h-full bg-slate-100 animate-pulse rounded-lg"></div>
      </div>
    )
  }

  // 2. Handle the edge case where loading is done, but data is missing
  if (!powerData) {
    return <div>No power data available for this ride.</div>
  }

  // 3. Render the actual chart
  return (
    <div className="border rounded-xl p-4 bg-white shadow-sm">
      <h2 className="text-xl mb-4 font-semibold">Power Output</h2>
      <RenderYourChart data={powerData} />
    </div>
  )
}
