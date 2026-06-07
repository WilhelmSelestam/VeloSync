"use client"

import { useRef, useState } from "react"
import { CalendarPlus, X, Loader2 } from "lucide-react"
import { Button } from "@/src/components/ui/button"
import { createEvent } from "../actions"
import { useGetUserRoutes } from "../hooks/useGetUserRoutes"
import Link from "next/link"
import { useQueryClient } from "@tanstack/react-query"

export function CreateEventForm() {
  const [isExpanded, setIsExpanded] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const { data: routes, isLoading: isLoadingRoutes } = useGetUserRoutes()
  const queryClient = useQueryClient()

  if (!isExpanded) {
    return (
      <div className="mb-6">
        <Button
          onClick={() => setIsExpanded(true)}
          className="flex items-center gap-2 px-4 py-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          Host a New Event
        </Button>
      </div>
    )
  }

  return (
    <div className="mb-6 max-w-md bg-white p-6 rounded-md shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
      <form
        ref={formRef}
        action={async (formData) => {
          await createEvent(formData)
          formRef.current?.reset()
          queryClient.invalidateQueries({ queryKey: ["events"] })
          setIsExpanded(false)
        }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between mb-4 border-b pb-2">
          <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-slate-600" />
            Host a New Event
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
            name="title"
            required
            className="border p-2 rounded-md text-sm"
            placeholder="Sunday Long Ride"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Description</label>
          <textarea
            name="description"
            className="border p-2 rounded-md text-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Start Time</label>
          <input
            type="datetime-local"
            name="startTime"
            required
            className="border p-2 rounded-md text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold">Meeting Point</label>
            <input
              name="meetingPoint"
              required
              className="border p-2 rounded-md text-sm"
              placeholder="City Square"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold">Target Speed (km/h)</label>
            <input
              type="number"
              name="targetSpeedKph"
              required
              className="border p-2 rounded-md text-sm"
              placeholder="28"
            />
          </div>
        </div>

        {/* Must implement choosing one of the users routes */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-slate-700">
            Route ID
          </label>
          {isLoadingRoutes ? (
            <div className="flex items-center gap-2 text-sm text-slate-500 border border-slate-300 p-2 rounded-md bg-slate-50 transition-all">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading routes...
            </div>
          ) : !routes || routes.length === 0 ? (
            <div className="text-sm text-slate-500 border border-slate-300 p-3 rounded-md bg-slate-50 flex flex-col gap-2">
              <p>No saved routes found.</p>
              <Link
                href="/profile"
                className="text-blue-600 hover:underline font-medium"
              >
                Sync routes from Strava on your profile
              </Link>
            </div>
          ) : (
            <select
              name="routeId"
              required
              defaultValue=""
              className="border border-slate-300 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all bg-white"
            >
              <option value="" disabled>
                Select a saved route
              </option>
              {routes?.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.name} ({(route.distance / 1000).toFixed(0)} km)
                </option>
              ))}
            </select>
          )}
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
          <Button type="submit" className="flex-1 cursor-pointer">
            Create Event
          </Button>
        </div>
      </form>
    </div>
  )
}
