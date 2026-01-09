import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { LoginForm } from '@/components/auth/login-form'
import Link from 'next/link'

export default async function LoginPage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="w-full max-w-md space-y-8 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-purple-600 mb-2">Sign In</h1>
        <p className="text-gray-600">Welcome back to Faceless Video Generator</p>
      </div>
      <LoginForm />
      <p className="text-center text-sm text-gray-600">
        Don't have an account?{' '}
        <Link href="/register" className="text-purple-600 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  )
}

