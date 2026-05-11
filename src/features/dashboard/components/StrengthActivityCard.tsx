"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Activity } from "@/src/lib/db/schema/activities"
import { useRouter, useSearchParams } from "next/navigation"

type StrengthActivityCardProps = {
  activityData: Activity
}

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function StrengthActivityCard({
  activityData,
}: StrengthActivityCardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isExpanded, setIsExpanded] = useState(false)

  const params = new URLSearchParams(searchParams.toString())
  params.set("activityId", activityData.id)

  return (
    <Card
      className={
        "w-full rounded-md max-w-sm flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300 cursor-pointer"
      }
    >
      <div className="flex flex-col grow">
        <CardHeader>
          <CardTitle className="text-lg line-clamp-1" title={activityData.name}>
            {activityData.name}
          </CardTitle>
          {/* <CardDescription className="line-clamp-2 min-h-10">
            {activityData.description || "No description provided."}
          </CardDescription> */}
        </CardHeader>

        <CardContent className="grow">
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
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
                Avg HR
              </span>
              <span className="font-medium text-slate-800 px-2 py-0.5 bg-red-100 rounded-md w-fit">
                {Math.round(activityData.average_heartrate)} bpm
              </span>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}
