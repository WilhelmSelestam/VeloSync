"use client"

import { use } from "react"
import { useQuery } from "@tanstack/react-query"
import { getWorkout } from "@/src/features/workout/actions"
import { WorkoutLayout } from "@/src/features/workout/WorkoutLayout"
import { WorkoutRenderer } from "@/src/features/workout/WorkoutRenderer"

export default function WorkoutPage({
  params,
}: {
  params: Promise<{ workoutId: string }>
}) {
  const { workoutId } = use(params)

  const {
    data: workout,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["workout", workoutId],
    queryFn: async () => await getWorkout(workoutId),
  })

  if (isLoading) {
    return <main className="p-8">Loading...</main>
  }

  if (isError || !workout) {
    return <main className="p-8">Error loading workout</main>
  }

  return (
    <WorkoutLayout workout={workout}>
      <WorkoutRenderer workout={workout} />
    </WorkoutLayout>
  )
}
