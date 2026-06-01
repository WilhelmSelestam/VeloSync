import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/src/features/auth/functions"
import { connectStravaAccount } from "@/src/features/integrations/strava-service"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error || !code) {
    const redirectUrl = req.nextUrl.clone()
    redirectUrl.pathname = "/dashboard"
    redirectUrl.search = "?error=strava_auth_denied"
    return NextResponse.redirect(redirectUrl)
  }

  const user = await getCurrentUser()
  if (!user) {
    const redirectUrl = req.nextUrl.clone()
    redirectUrl.pathname = "/login"
    return NextResponse.redirect(redirectUrl)
  }

  const result = await connectStravaAccount(user.id, code)

  const redirectUrl = req.nextUrl.clone()

  if (!result.success) {
    redirectUrl.pathname = "/dashboard"
    redirectUrl.search = `?error=strava_${result.error}`
    return NextResponse.redirect(redirectUrl)
  }

  redirectUrl.pathname = "/dashboard/settings"
  redirectUrl.search = "?strava=connected"
  return NextResponse.redirect(redirectUrl)
}
