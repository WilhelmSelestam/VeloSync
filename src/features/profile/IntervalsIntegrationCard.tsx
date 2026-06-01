"use client"

import { useState, useTransition, useRef } from "react"
import { connectIntegration } from "@/src/features/actions/integrations"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card"
import { Label } from "@/src/components/ui/label"
import { Input } from "@/src/components/ui/input"
import { Button } from "@/src/components/ui/button"

export function IntervalsIntegrationCard({
  isConnected,
}: {
  isConnected: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(isConnected)
  const formRef = useRef<HTMLFormElement>(null)

  const handleAction = (formData: FormData) => {
    const athleteId = formData.get("athleteId") as string
    const apiKey = formData.get("apiKey") as string

    if (!athleteId || !apiKey) return

    setSuccess(true)
    formRef.current?.reset()

    startTransition(async () => {
      try {
        await connectIntegration("intervals.icu", athleteId, apiKey)
      } catch (err) {
        console.error("Failed to connect integration", err)
        setSuccess(false)
      }
    })
  }

  return (
    <Card className="max-w-4xl mx-auto w-full">
      <CardHeader>
        <CardTitle>Intervals.icu</CardTitle>
        <CardDescription>
          Connect to Intervals.icu to sync your data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={handleAction}
          ref={formRef}
          className="space-y-4 max-w-md"
        >
          <div className="flex flex-col space-y-2">
            <Label htmlFor="athleteId">Intervals.icu Athlete ID</Label>
            <Input
              id="athleteId"
              name="athleteId"
              placeholder="e.g. i123456"
              disabled={isPending}
              required
            />
          </div>
          <div className="flex flex-col space-y-2">
            <Label htmlFor="apiKey">Intervals.icu API Key</Label>
            <Input
              id="apiKey"
              name="apiKey"
              type="password"
              placeholder="Enter your API key"
              disabled={isPending}
              required
            />
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Connecting..."
              : isConnected
                ? "Update Connection"
                : "Connect"}
          </Button>
          {(success || isConnected) && (
            <p className="text-sm text-green-600 mt-2 font-medium">
              {success && !isConnected
                ? "Connected successfully!"
                : "Status: Connected"}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
