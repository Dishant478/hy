import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { RegisterForm } from '@/components/auth/register-form'
import Link from 'next/link'

export default async function RegisterPage() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="w-full max-w-md space-y-8 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-purple-600 mb-2">Create Account</h1>
        <p className="text-gray-600">Start creating faceless videos today</p>
      </div>
      <RegisterForm />
      <p className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link href="/login" className="text-purple-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

