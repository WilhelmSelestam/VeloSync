import { Button } from "@/src/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { ActivityData } from "../../types"
import { useRouter, useSearchParams } from "next/navigation"

type ActivityCardProps = {
  activityData: ActivityData
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`
  }
  return `${minutes}m ${seconds}s`
}

export function ActivityCard({ activityData }: ActivityCardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const params = new URLSearchParams(searchParams.toString())
  params.set("activityId", activityData.id)

  const distanceKm = (activityData.distance / 1000).toFixed(2)
  const speedKmh = (activityData.average_speed * 3.6).toFixed(1)

  const activitySearchParam = "/activity/" + activityData.name

  return (
    <Card className="w-full max-w-sm flex flex-col hover:border-slate-300 transition-colors">
      <CardHeader>
        <CardTitle className="text-lg line-clamp-1" title={activityData.name}>
          {activityData.name}
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-[40px]">
          {activityData.description || "No description provided."}
        </CardDescription>
      </CardHeader>

      <CardContent className="grow">
        <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Distance
            </span>
            <span className="font-medium text-slate-800">{distanceKm} km</span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Time
            </span>
            <span className="font-medium text-slate-800">
              {formatDuration(activityData.moving_time)}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Avg Power
            </span>
            <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 text-orange-800 rounded-md w-fit">
              {Math.round(activityData.average_power)} W
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Normalized Power
            </span>
            <span className="font-medium text-slate-800 px-2 py-0.5 bg-orange-100 text-orange-800 rounded-md w-fit">
              {Math.round(activityData.normalized_power)} W
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Avg HR
            </span>
            <span className="font-medium text-slate-800 px-2 py-0.5 bg-red-100 text-red-800 rounded-md w-fit">
              {Math.round(activityData.average_heartrate)} bpm
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
              Avg Speed
            </span>
            <span className="font-medium text-slate-800">{speedKmh} km/h</span>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          variant="outline"
          className="w-full"
          onClick={() =>
            router.push(activitySearchParam + "?" + params.toString())
          }
        >
          View Details
        </Button>
      </CardFooter>
    </Card>
  )
}
