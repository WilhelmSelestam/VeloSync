"use client"

import { useState } from "react"
import Papa from "papaparse"
import CombinedChart from "./components/CombinedChart"
import { processWorkoutData, DataPoint } from "./utils/processWorkoutData"
import { ParentSize } from "@visx/responsive"
import BarChart from "./components/BarChart"

export default function Home() {
  const [powerData, setPowerData] = useState<DataPoint[]>([])
  const [breathingData, setBreathingData] = useState<DataPoint[]>([])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const { powerData, breathingData } = processWorkoutData(result.data)
        setPowerData(powerData)
        setBreathingData(breathingData)
      },
    })
  }

  return (
    <main className="min-h-screen p-8 bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
        </div>

        <div className="w-full h-100 border border-gray-200 mt-4 rounded-lg">
          <ParentSize>
            {({ width, height }) => <BarChart width={width} height={height} />}
          </ParentSize>
        </div>

        {/* {powerData.length > 0 && breathingData.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800">
              Workout Analysis
            </h3>
            <CombinedChart
              powerData={powerData}
              breathingData={breathingData}
            />
          </div>
        )} */}
      </div>
    </main>
  )
}
