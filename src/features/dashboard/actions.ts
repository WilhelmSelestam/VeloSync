"use server"

import {
  getRecentActivities,
  getPlannedWorkouts,
} from "@/src/features/integrations/intervals/actions"
import { Workout } from "@/src/features/workout/types"

export async function getUnifiedDashboardWorkouts(): Promise<Workout[]> {
  const [completedDrizzleRows, plannedDrizzleRows] = await Promise.all([
    getRecentActivities(),
    getPlannedWorkouts(),
  ])

  const completedWorkouts: Workout[] = completedDrizzleRows.map((act) => {
    const base = {
      id: act.id,
      status: "completed" as const,
      date: new Date(act.start_date_local),
      title: act.name,
      duration: Math.round(act.duration),
    }

    if (act.type === "Run") {
      return {
        ...base,
        type: "Run",
        averageHeartRate: act.average_heartrate || 0,
        distance: act.distance || 0,
        averageSpeed: act.average_speed || 0,
        heartRateData: [], // Default to empty, will fetch independently in detailed view
        tss: act.tss || 0,
      }
    } else if (act.type === "WeightTraining") {
      return {
        ...base,
        type: "WeightTraining",
        averageHeartRate: act.average_heartrate || 0,
        heartRateData: [],
        tss: act.tss || 0,
      }
    } else {
      // Default to Cycling/Ride for others like VirtualRide / Ride
      return {
        ...base,
        type: "Ride",
        averagePower: act.average_power || 0,
        normalizedPower: act.normalized_power || 0,
        tss: act.tss || 0,
        averageHeartRate: act.average_heartrate || 0,
        distance: act.distance || 0,
        averageSpeed: act.average_speed || 0,
        heartRateData: [],
        powerData: [],
      }
    }
  })

  const plannedWorkouts = plannedDrizzleRows.reduce((acc: Workout[], plan) => {
    const planDateStr = plan.start_date_local.slice(0, 10)

    const isCompleted = completedDrizzleRows.some(
      (completed) =>
        completed.start_date_local.startsWith(planDateStr) &&
        completed.type === plan.type,
    )

    if (!isCompleted) {
      const base = {
        id: plan.id,
        status: "planned" as const,
        date: new Date(plan.start_date_local),
        title: plan.name,
        duration: 0,
        description: plan.description || undefined,
      }

      if (plan.type === "Run") {
        acc.push({ ...base, type: "Run" })
      } else if (plan.type === "WeightTraining") {
        acc.push({ ...base, type: "WeightTraining" })
      } else if (plan.type === "GroupRide") {
        const eventId = plan.provider_activity_id?.split("_")[2] || ""
        acc.push({ ...base, type: "GroupRide", eventId })
      } else {
        acc.push({
          ...base,
          type: "Ride",
          targetPowerZone: 0,
          intervals: [],
        })
      }
    }

    return acc
  }, [])

  const unifiedTimeline = [...completedWorkouts, ...plannedWorkouts].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )

  return unifiedTimeline
}
