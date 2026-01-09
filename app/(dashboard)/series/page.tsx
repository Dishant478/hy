import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { SeriesList } from '@/components/series/series-list'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function SeriesPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return null
  }

  const series = await prisma.series.findMany({
    where: { userId: session.user.id },
    include: {
      videos: {
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      _count: {
        select: { videos: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Video Series</h2>
          <p className="text-gray-600 mt-1">Manage your automated video series</p>
        </div>
        <Link href="/series/new">
          <Button className="bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" />
            Create Series
          </Button>
        </Link>
      </div>

      <SeriesList series={series} />
    </div>
  )
}

