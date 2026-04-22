import { GoogleLoginButton } from "@/src/features/auth/components/google-login-button"

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-sm w-full text-center">
        <h1 className="text-2xl font-bold mb-6">Welcome</h1>
        <p className="text-slate-500 mb-8">Sign in to access your dashboard</p>
        <GoogleLoginButton />
      </div>
    </main>
  )
}
