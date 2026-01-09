import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { VideoList } from '@/components/videos/video-list'

export default async function VideosPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return null
  }

  const videos = await prisma.video.findMany({
    where: { userId: session.user.id },
    include: {
      series: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Videos</h2>
        <p className="text-gray-600 mt-1">View and manage your generated videos</p>
      </div>

      <VideoList videos={videos} />
    </div>
  )
}

