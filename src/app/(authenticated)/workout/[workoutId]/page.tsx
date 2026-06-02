"use client"

import { use } from "react"
import { useQuery } from "@tanstack/react-query"
import { getWorkout, WorkoutLayout, WorkoutRenderer } from "@/src/features/workout"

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
