"use client"

import { createClient } from "@/src/lib/supabase/client"

export function GoogleLoginButton() {
  const supabase = createClient()

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "http://localhost:3000/auth/callback",
      },
    })
  }

  return (
    <button
      onClick={handleLogin}
      className="bg-blue-500 text-white p-2 rounded"
    >
      Sign in with Google
    </button>
  )
}
