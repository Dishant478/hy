'use client'

import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { User } from 'lucide-react'

export function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-8 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <User className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  )
}

