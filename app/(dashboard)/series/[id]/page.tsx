import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { VideoList } from '@/components/videos/video-list'
import { Badge } from '@/components/ui/badge'
import { GenerateVideoButton } from '@/components/series/generate-video-button'

export default async function SeriesDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect('/login')
  }

  const series = await prisma.series.findUnique({
    where: { id: params.id, userId: session.user.id },
    include: {
      videos: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!series) {
    redirect('/series')
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{series.name}</h2>
          <p className="text-gray-600 mt-1">Manage your video series</p>
        </div>
        <GenerateVideoButton seriesId={series.id} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Series Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-gray-600">Content Type:</span>
              <p className="font-medium">{series.contentType}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Voice:</span>
              <p className="font-medium">{series.voiceName}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Art Style:</span>
              <p className="font-medium">{series.artStyle}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Aspect Ratio:</span>
              <p className="font-medium">{series.aspectRatio}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Status:</span>
              <Badge className={series.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                {series.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-gray-600">Total Videos:</span>
              <p className="font-medium text-2xl">{series.videos.length}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Completed:</span>
              <p className="font-medium text-2xl">
                {series.videos.filter(v => v.status === 'COMPLETED').length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Videos</h3>
        <VideoList videos={series.videos.map(v => ({ ...v, series: { id: series.id, name: series.name } }))} />
      </div>
    </div>
  )
}

