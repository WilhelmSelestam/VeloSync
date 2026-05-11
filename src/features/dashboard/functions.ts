import { Activity } from "@/src/lib/db/schema/activities"

export type ActivityWeekStats = {
  startDate: string
  endDate: string
  summary: {
    totalDuration: number
    totalDistance: number
    avgHr: number
    avgPower: number
  }
}

export function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h > 0 ? `${h}h ` : ""}${m}m`
}

export function calculateWeekStats(
  weekKey: string,
  activities: Activity[],
): ActivityWeekStats {
  const startDateObj = new Date(weekKey)
  const startDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(startDateObj)

  const endDateObj = new Date(weekKey)
  endDateObj.setDate(endDateObj.getDate() + 6)
  const endDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(endDateObj)

  let totalDuration = 0
  let totalDistance = 0
  let totalIntensityHr = 0
  let totalActivitiesWithHr = 0
  let totalIntensityPower = 0
  let totalActivitiesWithPower = 0

  activities.forEach((activity) => {
    totalDuration += activity.moving_time || 0
    totalDistance += activity.distance || 0

    if (activity.average_heartrate) {
      totalIntensityHr += activity.average_heartrate
      totalActivitiesWithHr++
    }
    if (activity.average_power) {
      totalIntensityPower += activity.average_power
      totalActivitiesWithPower++
    }
  })

  return {
    startDate,
    endDate,
    summary: {
      totalDuration,
      totalDistance,
      avgHr:
        totalActivitiesWithHr > 0
          ? Math.round(totalIntensityHr / totalActivitiesWithHr)
          : 0,
      avgPower:
        totalActivitiesWithPower > 0
          ? Math.round(totalIntensityPower / totalActivitiesWithPower)
          : 0,
    },
  }
}

export function groupActivitiesByWeek(activities: Activity[]) {
  const groupedActivities: Record<string, Activity[]> = {}

  activities.forEach((activity) => {
    const date = new Date(activity.start_date_local || new Date())

    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(date.setDate(diff))
    monday.setHours(0, 0, 0, 0)

    const weekKey = monday.toISOString()

    if (!groupedActivities[weekKey]) {
      groupedActivities[weekKey] = []
    }
    groupedActivities[weekKey].push(activity)
  })

  const sortedWeeks = Object.keys(groupedActivities).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  )

  return { groupedActivities, sortedWeeks }
}
