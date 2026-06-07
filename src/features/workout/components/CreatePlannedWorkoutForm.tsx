"use client"

import { useRef, useState } from "react"
import { CalendarPlus, X } from "lucide-react"
import { Button } from "@/src/components/ui/button"
import { createPlannedWorkout } from "../actions"
import { useQueryClient } from "@tanstack/react-query"

export function CreatePlannedWorkoutForm() {
  const [isExpanded, setIsExpanded] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const queryClient = useQueryClient()

  if (!isExpanded) {
    return (
      <div className="mb-6">
        <Button
          onClick={() => setIsExpanded(true)}
          className="flex items-center gap-2 px-4 py-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer bg-slate-800 text-white"
        >
          <CalendarPlus className="w-4 h-4" />
          Plan New Workout
        </Button>
      </div>
    )
  }

  return (
    <div className="mb-6 max-w-md bg-white p-6 rounded-md shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
      <form
        ref={formRef}
        action={async (formData) => {
          await createPlannedWorkout(formData)
          formRef.current?.reset()
          queryClient.invalidateQueries({ queryKey: ["unified-workouts"] })
          setIsExpanded(false)
        }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between mb-4 border-b pb-2">
          <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-slate-600" />
            Plan New Workout
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setIsExpanded(false)}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Close form"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Title</label>
          <input
            name="name"
            required
            className="border p-2 rounded-md text-sm"
            placeholder="Threshold Intervals"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Type</label>
          <select
            name="type"
            required
            defaultValue="Ride"
            className="border p-2 rounded-md text-sm bg-white"
          >
            <option value="Ride">Ride</option>
            <option value="Run">Run</option>
            <option value="WeightTraining">Weight Training</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Description</label>
          <textarea
            name="description"
            required
            className="border p-2 rounded-md text-sm"
            placeholder="e.g. 4x8m at threshold, 2m recovery"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Date</label>
          <input
            type="datetime-local"
            name="startDate"
            required
            className="border p-2 rounded-md text-sm"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsExpanded(false)}
            className="flex-1 cursor-pointer"
          >
            Cancel
          </Button>
          <Button type="submit" className="flex-1 cursor-pointer bg-slate-800">
            Save Workout
          </Button>
        </div>
      </form>
    </div>
  )
}
