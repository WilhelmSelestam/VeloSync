export interface RRDataPoint {
  timeMs: number
  rr: number
}

export function calculateBreathingRate(data: RRDataPoint[]) {
  if (data.length < 10) return { bpm: 0, peaks: [] }

  const windowSize = 5
  const smoothedData: RRDataPoint[] = []

  for (
    let i = Math.floor(windowSize / 2);
    i < data.length - Math.floor(windowSize / 2);
    i++
  ) {
    let sum = 0
    for (
      let j = -Math.floor(windowSize / 2);
      j <= Math.floor(windowSize / 2);
      j++
    ) {
      sum += data[i + j].rr
    }
    smoothedData.push({
      timeMs: data[i].timeMs,
      rr: sum / windowSize,
    })
  }

  const peaks: RRDataPoint[] = []
  for (let i = 1; i < smoothedData.length - 1; i++) {
    if (
      smoothedData[i].rr > smoothedData[i - 1].rr &&
      smoothedData[i].rr > smoothedData[i + 1].rr
    ) {
      peaks.push(smoothedData[i])
    }
  }

  const totalTimeMinutes =
    (data[data.length - 1].timeMs - data[0].timeMs) / 60000
  const breathsPerMinute = peaks.length / totalTimeMinutes

  return {
    breathsPerMinute: Math.round(breathsPerMinute * 10) / 10,
    smoothedData,
    peaks,
  }
}
