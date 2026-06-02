import { Workout } from "@/src/features/workout"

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
  workouts: Workout[],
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

  workouts.forEach((workout) => {
    if (workout.status === "completed") {
      totalDuration += workout.duration || 0

      if (workout.type === "cycling") {
        if (workout.averagePower) {
          totalIntensityPower += workout.averagePower
          totalActivitiesWithPower++
        }
      }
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

export function groupActivitiesByWeek(workouts: Workout[]) {
  const groupedData: Record<string, { workouts: Workout[] }> = {}

  const getWeekKey = (date: Date) => {
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(new Date(date).setDate(diff))
    monday.setHours(0, 0, 0, 0)
    return monday.toISOString()
  }

  workouts.forEach((workout) => {
    const weekKey = getWeekKey(workout.date)
    if (!groupedData[weekKey]) {
      groupedData[weekKey] = { workouts: [] }
    }
    groupedData[weekKey].workouts.push(workout)
  })

  const sortedWeeks = Object.keys(groupedData).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  )

  return { groupedData, sortedWeeks }
}
