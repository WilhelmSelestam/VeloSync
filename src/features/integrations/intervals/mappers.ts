import { z } from "zod"
import { IntervalsActivity, IntervalsPlannedWorkout } from "./types"
import {
  InsertActivity,
  InsertPlannedWorkout,
} from "@/src/lib/db/schema/activities"

export function mapToActivityData(
  rawActivity: IntervalsActivity,
  userId: string,
): InsertActivity {
  return {
    provider_activity_id: rawActivity.id,
    user_id: userId,
    name: rawActivity.name || "Untitled Activity",
    start_date_local: rawActivity.start_date_local,
    description: rawActivity.description || "",
    average_heartrate: rawActivity.average_heartrate || 0,
    average_power: rawActivity.icu_average_watts || 0,
    normalized_power: rawActivity.icu_weighted_avg_watts || 0,
    average_speed: rawActivity.average_speed || 0,
    duration: rawActivity.elapsed_time || 0,
    distance: rawActivity.distance || 0,
    moving_time: rawActivity.moving_time || 0,
    type: rawActivity.type || "Unknown activitytype",
    tss: rawActivity.icu_training_load || 0,
  }
}

export function mapToPlannedWorkoutData(
  rawActivity: IntervalsPlannedWorkout,
  userId: string,
): InsertPlannedWorkout {
  return {
    provider_activity_id: rawActivity.id.toString(),
    start_date_local: rawActivity.start_date_local,
    name: rawActivity.name || "Untitled Activity",
    type: rawActivity.type,
    description: rawActivity.description,
    user_id: userId,
  }
}
