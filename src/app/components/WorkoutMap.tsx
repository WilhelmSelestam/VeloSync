// import { MapContainer, TileLayer, Polyline } from "react-leaflet"
// import "leaflet/dist/leaflet.css"

// interface MapProps {
//   latlngStream: [number, number][] // Array of [latitude, longitude]
// }

// export default function WorkoutMap({ latlngStream }: MapProps) {
//   if (!latlngStream || latlngStream.length === 0) {
//     return (
//       <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
//         No GPS data for this activity (Indoor Ride?)
//       </div>
//     )
//   }

//   // Center the map on the starting coordinates
//   const startPoint = latlngStream[0]

//   return (
//     <div className="h-96 w-full rounded-lg overflow-hidden shadow-md border border-slate-200">
//       <MapContainer
//         center={startPoint}
//         zoom={12}
//         style={{ height: "100%", width: "100%" }}
//         scrollWheelZoom={false}
//       >
//         <TileLayer
//           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />
//         {/* Draw the GPS track in red */}
//         <Polyline
//           positions={latlngStream}
//           color="#ef4444"
//           weight={4}
//           opacity={0.8}
//         />
//       </MapContainer>
//     </div>
//   )
// }
