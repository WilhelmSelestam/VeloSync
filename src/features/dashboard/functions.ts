import { ActivityData } from "@/src/lib/db/schema/activities"

export function groupActivitiesByWeek(activities: ActivityData[]) {
  const grouped: Record<string, ActivityData[]> = {}

  activities.forEach((activity) => {
    const date = new Date(activity.start_date_local || new Date())

    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(date.setDate(diff))
    monday.setHours(0, 0, 0, 0)

    const weekKey = monday.toISOString()

    if (!grouped[weekKey]) {
      grouped[weekKey] = []
    }
    grouped[weekKey].push(activity)
  })

  const sortedWeeks = Object.keys(grouped).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime(),
  )

  return { grouped, sortedWeeks }
}
