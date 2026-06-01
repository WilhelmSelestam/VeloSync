"use client"

import { useState, useTransition } from "react"
import { handleStravaIntegration } from "@/src/features/actions/strava"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Button } from "@/src/components/ui/button"

export function StravaIntegrationCard({
  isConnected,
}: {
  isConnected: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)

  const handleStravaSync = () => {
    setSuccess(true)
    startTransition(async () => {
      try {
        await handleStravaIntegration()
      } catch (err) {
        console.error("Strava sync failed", err)
        setSuccess(false)
      }
    })
  }

  return (
    <Card className="max-w-4xl mx-auto w-full">
      <CardHeader>
        <CardTitle>Strava</CardTitle>
        <CardDescription>
          Connect to Strava and fetch your saved routes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4 max-w-md">
          <Button
            onClick={handleStravaSync}
            disabled={isPending}
            className="w-fit"
          >
            {isPending
              ? "Syncing..."
              : isConnected
                ? "Fetch & Sync Routes"
                : "Connect to Strava and save routes"}
          </Button>
          {(success || isConnected) && (
            <p className="text-sm text-green-600 font-medium">
              {success
                ? "Syncing routes... if not connected, you will be redirected to authenticate."
                : "Status: Connected"}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
