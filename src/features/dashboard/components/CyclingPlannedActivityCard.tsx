"use client"

import { useState } from "react"
import { Button } from "@/src/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { PlannedWorkout } from "@/src/lib/db/schema/activities"
import { Workout } from "@/src/features/types/workout"
import { useRouter, useSearchParams } from "next/navigation"

type PlannedCycling = Extract<
  Workout,
  { status: "planned"; type: "Ride" | "cycling" }
>

type CyclingPlannedActivityCardProps = {
  workout: PlannedCycling
}

type WorkoutStep = {
  duration?: string
  target: string
}

type WorkoutBlock = {
  repetitions: number
  steps: WorkoutStep[]
}

function parseDescription(
  description: string | null | undefined,
): WorkoutBlock[] {
  if (!description) return []

  const blocks: WorkoutBlock[] = []
  const rawBlocks = description.split(/\n\s*\n/)

  for (const rawBlock of rawBlocks) {
    const lines = rawBlock
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
    if (lines.length === 0) continue

    let repetitions = 1
    let startIndex = 0

    const repMatch = lines[0].match(/^(\d+)x$/i)
    if (repMatch) {
      repetitions = parseInt(repMatch[1], 10)
      startIndex = 1
    }

    const steps: WorkoutStep[] = []
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i]
      const stepMatch = line.match(/^-\s*(\S+)\s+(.+)$/)
      if (stepMatch) {
        steps.push({
          duration: stepMatch[1],
          target: stepMatch[2],
        })
      } else {
        steps.push({ target: line })
      }
    }

    blocks.push({ repetitions, steps })
  }

  return blocks
}

function getZoneColor(target: string) {
  const t = target.toLowerCase()
  if (t.includes("z1")) return "bg-slate-100 text-slate-700"
  if (t.includes("z2")) return "bg-blue-100 text-blue-800"
  if (t.includes("z3")) return "bg-green-100 text-green-800"
  if (t.includes("z4")) return "bg-yellow-100 text-yellow-800"
  if (t.includes("z5") || t.includes("95%"))
    return "bg-orange-100 text-orange-800"
  if (t.includes("z6")) return "bg-red-100 text-red-800"
  return "bg-slate-100 text-slate-800"
}

export function CyclingPlannedActivityCard({
  workout,
}: CyclingPlannedActivityCardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isExpanded, setIsExpanded] = useState(false)

  const parsedBlocks = parseDescription(workout.description)

  const dateFormatted = workout.date
    ? new Date(workout.date).toLocaleDateString()
    : "Planned"

  const cardInner = (
    <div className="flex flex-col grow h-full">
      <CardHeader className="pb-2">
        <div className="text-xs text-slate-500 font-medium mb-1">
          {dateFormatted}
        </div>
        <CardTitle className="text-lg line-clamp-1" title={workout.title}>
          {workout.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="grow pt-2 relative">
        <div className="flex flex-col gap-2 max-h-36 overflow-hidden relative">
          {parsedBlocks.map((block, idx) => (
            <div key={idx} className="flex flex-col gap-1 text-sm">
              {block.repetitions > 1 && (
                <span className="text-xs font-bold text-slate-500 uppercase">
                  {block.repetitions}x
                </span>
              )}
              {block.steps.map((step, sIdx) => (
                <div
                  key={sIdx}
                  className="flex justify-between items-center bg-slate-50 px-2 py-1 rounded"
                >
                  <span className="font-medium text-slate-700">
                    {step.duration || "-"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${getZoneColor(
                      step.target,
                    )}`}
                  >
                    {step.target}
                  </span>
                </div>
              ))}
            </div>
          ))}
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-linear-to-t from-white to-transparent pointer-events-none" />
        </div>
      </CardContent>

      <CardFooter className="mt-auto">
        <Button
          variant="outline"
          className="w-full"
          onClick={(e) => {
            e.stopPropagation()
            router.push(`/workout/${workout.id}`)
          }}
        >
          View Details
        </Button>
      </CardFooter>
    </div>
  )

  return (
    <>
      <Card
        className="w-full rounded-md max-w-100px flex flex-col hover:border-amber-300 hover:shadow-lg hover:scale-[1.02] z-10 transition-all duration-300 cursor-pointer"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return
          setIsExpanded(true)
        }}
      >
        {cardInner}
      </Card>

      {isExpanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setIsExpanded(false)}
        >
          <Card
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-4 right-4 z-20">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 rounded-full p-0 text-slate-500 hover:bg-slate-100"
                onClick={() => setIsExpanded(false)}
              >
                ✕
              </Button>
            </div>

            <CardHeader className="border-b border-slate-100 mb-4 pb-4">
              <div className="text-sm text-slate-500 font-medium mb-1">
                {dateFormatted}
              </div>
              <CardTitle className="text-2xl">{workout.title}</CardTitle>
            </CardHeader>

            <CardContent>
              <h3 className="text-lg font-semibold mb-4 text-slate-800">
                Planned Intervals
              </h3>
              <div className="flex flex-col gap-3">
                {parsedBlocks.length > 0 ? (
                  parsedBlocks.map((block, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col border border-slate-200 rounded-lg p-3 bg-slate-50/50"
                    >
                      {block.repetitions > 1 && (
                        <div className="text-sm font-bold text-indigo-600 mb-2 uppercase tracking-wide">
                          {block.repetitions}x Repeat
                        </div>
                      )}

                      <div className="flex flex-col gap-2">
                        {block.steps.map((step, sIdx) => (
                          <div
                            key={sIdx}
                            className="flex justify-between items-center text-sm border-b border-slate-100 last:border-0 pb-2 last:pb-0"
                          >
                            <span className="font-semibold text-slate-700 text-base">
                              {step.duration || "-"}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-md text-sm font-bold ${getZoneColor(
                                step.target,
                              )}`}
                            >
                              {step.target}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-sm italic">
                    No structured instructions found.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
