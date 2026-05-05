import { DataPoint } from "./components/DataStreamChart"

export function downsampleStreams(
  rawTime: (number | null)[],
  rawValue: (number | null)[],
  bucketSizeSeconds: number,
): DataPoint[] {
  if (bucketSizeSeconds <= 1) {
    const result: DataPoint[] = []
    rawTime.forEach((t, i) => {
      if (t !== null && rawValue[i] !== null) {
        result.push({ time: t, value: rawValue[i]! })
      }
    })
    return result
  }

  const result: DataPoint[] = []

  let currentBucketStart = rawTime[0] ?? 0
  let currentSum = 0
  let currentCount = 0

  for (let i = 0; i < rawTime.length; i++) {
    const t = rawTime[i]
    const v = rawValue[i]

    if (t === null || v === null) continue

    if (t >= currentBucketStart + bucketSizeSeconds) {
      if (currentCount > 0) {
        result.push({
          time: Math.round(currentBucketStart + bucketSizeSeconds / 2),
          value: currentSum / currentCount,
        })
      }

      currentBucketStart = currentBucketStart + bucketSizeSeconds
      while (t >= currentBucketStart + bucketSizeSeconds) {
        currentBucketStart += bucketSizeSeconds
      }

      currentSum = v
      currentCount = 1
    } else {
      currentSum += v
      currentCount++
    }
  }

  if (currentCount > 0) {
    result.push({
      time: Math.round(currentBucketStart + bucketSizeSeconds / 2),
      value: currentSum / currentCount,
    })
  }

  return result
}
