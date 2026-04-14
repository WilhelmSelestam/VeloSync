// "use client"

// import { useState } from "react"
// import Papa from "papaparse"
// import RRChart from "./components/RRChart"
// import { calculateBreathingRate, RRDataPoint } from "./utils/calculateBreathing"

// export default function Home() {
//   const [chartData, setChartData] = useState<RRDataPoint[]>([])
//   const [peaks, setPeaks] = useState<RRDataPoint[]>([])
//   const [breathingRate, setBreathingRate] = useState<number | null>(null)

//   const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0]
//     if (!file) return

//     Papa.parse(file, {
//       complete: (result) => {
//         // Map raw CSV rows into an array of { timeMs, rr }
//         // Assuming CSV has a single column of R-R intervals in milliseconds
//         let currentTime = 0
//         const parsedData: RRDataPoint[] = result.data
//           .map((row: any) => {
//             const rr = Number(row[0])
//             if (isNaN(rr) || rr === 0) return null

//             currentTime += rr // Accumulate time
//             return { timeMs: currentTime, rr }
//           })
//           .filter(Boolean) as RRDataPoint[]

//         const analysis = calculateBreathingRate(parsedData)

//         setChartData(analysis.smoothedData)
//         setPeaks(analysis.peaks)
//         setBreathingRate(analysis.breathsPerMinute)
//       },
//       header: false, // Set to true if your CSV has headers like "RR"
//     })
//   }

//   return (
//     <main className="min-h-screen p-8 bg-gray-50 text-gray-900 font-sans">
//       <div className="max-w-4xl mx-auto space-y-6">
//         <h1 className="text-3xl font-bold">Polar H9 Breathing Rate Analyzer</h1>

//         <div className="bg-white p-6 rounded-lg shadow-md">
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Upload R-R Interval CSV
//           </label>
//           <input
//             type="file"
//             accept=".csv"
//             onChange={handleFileUpload}
//             className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
//           />
//         </div>

//         {breathingRate !== null && (
//           <div className="bg-blue-600 text-white p-6 rounded-lg shadow-md text-center">
//             <h2 className="text-xl font-semibold opacity-90">
//               Estimated Breathing Rate
//             </h2>
//             <p className="text-5xl font-bold mt-2">
//               {breathingRate} <span className="text-2xl">BPM</span>
//             </p>
//           </div>
//         )}

//         {chartData.length > 0 && (
//           <div>
//             <h3 className="text-lg font-semibold mb-2">
//               RSA Wave & Detected Breaths (Red Dots)
//             </h3>
//             <RRChart data={chartData} peaks={peaks} />
//           </div>
//         )}
//       </div>
//     </main>
//   )
// }

"use client"

import { useState } from "react"
import Papa from "papaparse"
import CombinedChart from "./components/CombinedChart"
import { processWorkoutData, DataPoint } from "./utils/processWorkoutData"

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
        <h1 className="text-3xl font-extrabold text-slate-800">
          Cycling Ventilatory Dashboard
        </h1>
        <p className="text-slate-600">
          Upload your custom Python{" "}
          <code className="bg-slate-200 px-1 rounded">workout_data.csv</code>
        </p>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
        </div>

        {powerData.length > 0 && breathingData.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800">
              Workout Analysis
            </h3>
            <CombinedChart
              powerData={powerData}
              breathingData={breathingData}
            />
          </div>
        )}
      </div>
    </main>
  )
}
