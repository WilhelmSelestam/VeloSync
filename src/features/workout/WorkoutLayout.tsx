"use client"

import { ReactNode } from "react"
import { Workout } from "@/src/features/types/workout"
import { Button } from "@/src/components/ui/button"
import { ArrowLeft, Edit, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"

export function WorkoutLayout({
  workout,
  children,
}: {
  workout: Workout
  children: ReactNode
}) {
  const router = useRouter()

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="mb-8 border-b pb-4 flex justify-between items-end">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 text-slate-500"
              onClick={() => router.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <h1 className="text-3xl font-extrabold">{workout.title}</h1>
            <p className="text-slate-500 font-medium">
              {workout.date.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Will implement in the future */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </header>

        {children}
      </div>
    </main>
  )
}
