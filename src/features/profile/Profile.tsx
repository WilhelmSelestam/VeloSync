"use client"

import { useState, useTransition, useRef } from "react"
import { User } from "@/src/lib/db/schema/users"
import { updateUserProfile } from "@/src/features/users/actions"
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

type ProfileProps = {
  user: User
}

type ZoneSettingsProps = {
  baseLabel: string
  baseId: string
  basePlaceholder: string
  baseValue: string
  onBaseChange: (val: string) => void
  zonesLabel: string
  zonesPct: string[]
  onZonePctChange: (index: number, val: string) => void
  unit: string
}

function ZoneSettings({
  baseLabel,
  baseId,
  basePlaceholder,
  baseValue,
  onBaseChange,
  zonesLabel,
  zonesPct,
  onZonePctChange,
  unit,
}: ZoneSettingsProps) {
  const hasBaseValue = baseValue !== "" && !isNaN(parseInt(baseValue, 10))
  const baseValueNum = hasBaseValue ? parseInt(baseValue, 10) : 0

  return (
    <div className="flex flex-col space-y-4 mx-auto w-full">
      <div className="flex flex-row items-center gap-4">
        <Label htmlFor={baseId} className="whitespace-nowrap">
          {baseLabel}
        </Label>
        <Input
          id={baseId}
          type="number"
          placeholder={basePlaceholder}
          value={baseValue}
          onChange={(e) => onBaseChange(e.target.value)}
          className="w-20"
        />
      </div>

      <div className="flex flex-col space-y-2">
        <Label>{zonesLabel}</Label>
        {zonesPct.map((val, i) => {
          const prevPct = i === 0 ? "0" : zonesPct[i - 1]
          const prevVal =
            hasBaseValue && !isNaN(parseInt(prevPct, 10))
              ? Math.round((parseInt(prevPct, 10) / 100) * baseValueNum)
              : 0
          const upperVal =
            hasBaseValue && !isNaN(parseInt(val, 10))
              ? Math.round((parseInt(val, 10) / 100) * baseValueNum)
              : 0

          return (
            <div
              key={`${baseId}-zone-${i}`}
              className="flex items-center gap-2"
            >
              <Label className="w-16">Zone {i + 1}</Label>
              <Input
                className="text-center w-15"
                value={prevPct + "%  "}
                disabled
              />

              <span>-</span>
              <Input
                type="number"
                value={val}
                onChange={(e) => onZonePctChange(i, e.target.value)}
                className="w-15 text-center"
              />
              <span className="w-4">%</span>
              {hasBaseValue && !isNaN(parseInt(val, 10)) && (
                <span className="ml-2">
                  ({prevVal} - {upperVal} {unit})
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Profile({ user }: ProfileProps) {
  const [cyclingFtp, setCyclingFtp] = useState(
    user.cycling_ftp?.toString() || "",
  )
  const [threasholdHeartrate, setThreasholdHeartrate] = useState(
    user.threashold_heartrate?.toString() || "",
  )

  const [powerZonesPct, setPowerZonesPct] = useState<string[]>(() => {
    const ftp = user.cycling_ftp
    if (user.power_zones && ftp) {
      return user.power_zones.map((w) => Math.round((w / ftp) * 100).toString())
    }
    return ["55", "75", "90", "105", "120", "150"]
  })

  const [hrZonesPct, setHrZonesPct] = useState<string[]>(() => {
    const lthr = user.threashold_heartrate
    if (user.hearrate_zones && lthr) {
      return user.hearrate_zones.map((bpm) =>
        Math.round((bpm / lthr) * 100).toString(),
      )
    }
    return ["68", "83", "94", "105", "120"]
  })

  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")

  const handlePowerZonePctChange = (index: number, val: string) => {
    const newZones = [...powerZonesPct]
    newZones[index] = val
    setPowerZonesPct(newZones)
  }

  const handleHrZonePctChange = (index: number, val: string) => {
    const newZones = [...hrZonesPct]
    newZones[index] = val
    setHrZonesPct(newZones)
  }

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage("")

    const ftp = cyclingFtp ? parseInt(cyclingFtp, 10) : null
    const thrHr = threasholdHeartrate ? parseInt(threasholdHeartrate, 10) : null

    const pZones = ftp
      ? powerZonesPct
          .map((pct) => Math.round((parseInt(pct, 10) / 100) * ftp))
          .filter((val) => !isNaN(val))
      : null

    const hrZones = thrHr
      ? hrZonesPct
          .map((pct) => Math.round((parseInt(pct, 10) / 100) * thrHr))
          .filter((val) => !isNaN(val))
      : null

    try {
      await updateUserProfile({
        cycling_ftp: ftp,
        threashold_heartrate: thrHr,
        power_zones: pZones && pZones.length > 0 ? pZones : null,
        hearrate_zones: hrZones && hrZones.length > 0 ? hrZones : null,
      })
      setMessage("Profile updated successfully!")
    } catch (error) {
      setMessage("Error updating profile")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 mb-8">
      <Card className="max-w-4xl mx-auto mt-8 w-full">
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            Update your training configurations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-2">
            <p>
              <strong>Name:</strong> {user.full_name}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x-2">
              <div className="md:pr-6">
                <ZoneSettings
                  baseLabel="Cycling FTP (W)"
                  baseId="cycling_ftp"
                  basePlaceholder="e.g. 250"
                  baseValue={cyclingFtp}
                  onBaseChange={setCyclingFtp}
                  zonesLabel="Power Zones (% of FTP)"
                  zonesPct={powerZonesPct}
                  onZonePctChange={handlePowerZonePctChange}
                  unit="W"
                />
              </div>

              <div className="md:pl-6 pt-6 md:pt-0">
                <ZoneSettings
                  baseLabel="Threshold Heart Rate (BPM)"
                  baseId="threashold_heartrate"
                  basePlaceholder="e.g. 170"
                  baseValue={threasholdHeartrate}
                  onBaseChange={setThreasholdHeartrate}
                  zonesLabel="Heart Rate Zones (% of LTHR)"
                  zonesPct={hrZonesPct}
                  onZonePctChange={handleHrZonePctChange}
                  unit="BPM"
                />
              </div>
            </div>

            <Button type="submit" disabled={isLoading} className="mt-4">
              {isLoading ? "Saving..." : "Save Settings"}
            </Button>

            {message && <p className="text-sm mt-4 text-primary">{message}</p>}
          </form>
        </CardContent>
      </Card>

      <IntegrationsCard />
    </div>
  )
}

function IntegrationsCard() {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const handleAction = (formData: FormData) => {
    const athleteId = formData.get("athleteId") as string
    const apiKey = formData.get("apiKey") as string

    if (!athleteId || !apiKey) return

    // Optimistic update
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
        <CardTitle>Integrations</CardTitle>
        <CardDescription>
          Connect to external services to sync your data.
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
            {isPending ? "Connecting..." : "Connect"}
          </Button>
          {success && (
            <p className="text-sm text-green-600 mt-2 font-medium">
              Connected!
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
