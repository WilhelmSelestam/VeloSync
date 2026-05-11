// "use client"

// import { useState, useRef } from "react"

// export default function WorkoutController() {
//   const [hrmConnected, setHrmConnected] = useState(false)
//   const [trainerConnected, setTrainerConnected] = useState(false)
//   const [currentHR, setCurrentHR] = useState<number | null>(null)
//   const [targetPower, setTargetPower] = useState<number>(150)
//   const [errorMessage, setErrorMessage] = useState<string>("")

//   const trainerControlRef = useRef<BluetoothRemoteGATTCharacteristic | null>(
//     null,
//   )

//   const connectHRM = async () => {
//     try {
//       setErrorMessage("")
//       const device = await navigator.bluetooth.requestDevice({
//         filters: [{ services: ["heart_rate"] }],
//       })

//       const server = await device.gatt?.connect()
//       if (!server) throw new Error("Could not connect to HRM GATT server.")

//       const service = await server.getPrimaryService("heart_rate")
//       const characteristic = await service.getCharacteristic(
//         "heart_rate_measurement",
//       )

//       await characteristic.startNotifications()

//       characteristic.addEventListener(
//         "characteristicvaluechanged",
//         (event: any) => {
//           const value: DataView = event.target.value
//           const flags = value.getUint8(0)
//           const is16Bit = flags & 0x01
//           const hr = is16Bit ? value.getUint16(1, true) : value.getUint8(1)

//           setCurrentHR(hr)
//         },
//       )

//       setHrmConnected(true)
//     } catch (error: any) {
//       setErrorMessage(`HRM Error: ${error.message}`)
//     }
//   }

//   const connectTrainer = async () => {
//     try {
//       setErrorMessage("")
//       const device = await navigator.bluetooth.requestDevice({
//         filters: [{ services: ["fitness_machine"] }],
//       })

//       const server = await device.gatt?.connect()
//       if (!server) throw new Error("Could not connect to Trainer GATT server.")

//       const service = await server.getPrimaryService("fitness_machine")

//       // Get the Control Point to send commands (ERG mode)
//       const controlPoint = await service.getCharacteristic(
//         "fitness_machine_control_point",
//       )
//       trainerControlRef.current = controlPoint

//       // Request Control of the trainer (Opcode 0x00)
//       // We must do this before the trainer will accept target power commands
//       const requestControlBuffer = new Uint8Array([0x00])
//       await controlPoint.writeValue(requestControlBuffer)

//       setTrainerConnected(true)
//     } catch (error: any) {
//       setErrorMessage(`Trainer Error: ${error.message}`)
//     }
//   }

//   // --- SEND TARGET POWER (ERG MODE) ---
//   const setTrainerErgMode = async (watts: number) => {
//     if (!trainerControlRef.current) {
//       setErrorMessage("Trainer is not connected.")
//       return
//     }

//     try {
//       // FTMS Set Target Power: Opcode 0x05, followed by INT16 Power (Little Endian)
//       const buffer = new ArrayBuffer(3)
//       const view = new DataView(buffer)

//       view.setUint8(0, 0x05) // Opcode for "Set Target Power"
//       view.setInt16(1, watts, true) // true = Little Endian format

//       await trainerControlRef.current.writeValue(buffer)
//       setTargetPower(watts)
//     } catch (error: any) {
//       setErrorMessage(`ERG Error: ${error.message}`)
//     }
//   }

//   return (
//     <div className="p-8 max-w-xl mx-auto font-sans">
//       <h1 className="text-3xl font-bold mb-6">Indoor Training Controller</h1>

//       {errorMessage && (
//         <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-lg">
//           {errorMessage}
//         </div>
//       )}

//       <div className="grid grid-cols-2 gap-4 mb-8">
//         <button
//           onClick={connectHRM}
//           disabled={hrmConnected}
//           className="p-4 bg-blue-600 text-white rounded disabled:opacity-50"
//         >
//           {hrmConnected ? "HRM Connected" : "Connect Heart Rate"}
//         </button>

//         <button
//           onClick={connectTrainer}
//           disabled={trainerConnected}
//           className="p-4 bg-green-600 text-white rounded disabled:opacity-50"
//         >
//           {trainerConnected ? "Trainer Connected" : "Connect Tacx Neo"}
//         </button>
//       </div>

//       <div className="grid grid-cols-2 gap-4 mb-8 text-center bg-gray-100 p-6 rounded-lg shadow-inner">
//         <div>
//           <h2 className="text-sm uppercase text-gray-500 font-bold">
//             Heart Rate
//           </h2>
//           <p className="text-5xl font-mono">
//             {currentHR !== null ? currentHR : "--"}{" "}
//             <span className="text-lg">bpm</span>
//           </p>
//         </div>
//         <div>
//           <h2 className="text-sm uppercase text-gray-500 font-bold">
//             Target Power
//           </h2>
//           <p className="text-5xl font-mono text-blue-600">
//             {targetPower} <span className="text-lg">W</span>
//           </p>
//         </div>
//       </div>

//       <div className="flex flex-col gap-4 border-t pt-6">
//         <h3 className="font-bold text-xl">Adjust ERG Mode</h3>
//         <div className="flex gap-4">
//           <button
//             onClick={() => setTrainerErgMode(targetPower - 10)}
//             className="flex-1 p-3 bg-gray-200 hover:bg-gray-300 rounded font-bold"
//           >
//             - 10 W
//           </button>
//           <button
//             onClick={() => setTrainerErgMode(targetPower + 10)}
//             className="flex-1 p-3 bg-gray-200 hover:bg-gray-300 rounded font-bold"
//           >
//             + 10 W
//           </button>
//         </div>
//       </div>
//     </div>
//   )
// }

export default function WorkoutPage() {
  return <h1>Workout</h1>
}
