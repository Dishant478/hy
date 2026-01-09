import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return null
  }

  const [seriesCount, videosCount, completedVideos] = await Promise.all([
    prisma.series.count({ where: { userId: session.user.id } }),
    prisma.video.count({ where: { userId: session.user.id } }),
    prisma.video.count({ 
      where: { 
        userId: session.user.id,
        status: 'COMPLETED'
      } 
    }),
  ])

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome back!</h2>
          <p className="text-gray-600 mt-1">Create and manage your faceless video series</p>
        </div>
        <Link href="/series/new">
          <Button className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Series
          </Button>
        </Link>
      </div>

      <StatsCards
        seriesCount={seriesCount}
        videosCount={videosCount}
        completedVideos={completedVideos}
      />
    </div>
  )
}

