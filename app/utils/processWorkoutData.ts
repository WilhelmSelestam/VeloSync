export interface DataPoint {
  time: number
  value: number
}

export function processWorkoutData(csvData: any[]) {
  const powerData: DataPoint[] = []
  const rrData: DataPoint[] = []

  csvData.forEach((row) => {
    const time = parseFloat(row.time)
    if (isNaN(time)) return

    if (row.sensor === "POWER") {
      powerData.push({ time, value: parseFloat(row.value_1) })
    } else if (row.sensor === "HR") {
      rrData.push({ time, value: parseFloat(row.value_2) })
    }
  })

  const windowSize = 5
  const smoothedRR: DataPoint[] = []
  for (let i = 2; i < rrData.length - 2; i++) {
    const sum = rrData
      .slice(i - 2, i + 3)
      .reduce((acc, curr) => acc + curr.value, 0)
    smoothedRR.push({ time: rrData[i].time, value: sum / windowSize })
  }

  const peaks: DataPoint[] = []
  for (let i = 1; i < smoothedRR.length - 1; i++) {
    if (
      smoothedRR[i].value > smoothedRR[i - 1].value &&
      smoothedRR[i].value > smoothedRR[i + 1].value
    ) {
      peaks.push(smoothedRR[i])
    }
  }

  const breathingData: DataPoint[] = []
  for (let i = 1; i < peaks.length; i++) {
    const timeDiffSeconds = peaks[i].time - peaks[i - 1].time
    const bpm = 60 / timeDiffSeconds

    if (bpm > 5 && bpm < 60) {
      breathingData.push({
        time: peaks[i].time,
        value: Math.round(bpm * 10) / 10,
      })
    }
  }

  return { powerData, breathingData }
}
