import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VideoPlayer } from '@/components/videos/video-player'
import { Download, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function VideoDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect('/login')
  }

  const video = await prisma.video.findUnique({
    where: { id: params.id, userId: session.user.id },
    include: {
      series: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })

  if (!video) {
    redirect('/videos')
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-gray-100 text-gray-700',
    GENERATING_SCRIPT: 'bg-blue-100 text-blue-700',
    GENERATING_AUDIO: 'bg-yellow-100 text-yellow-700',
    GENERATING_IMAGES: 'bg-orange-100 text-orange-700',
    ASSEMBLING_VIDEO: 'bg-purple-100 text-purple-700',
    COMPLETED: 'bg-green-100 text-green-700',
    FAILED: 'bg-red-100 text-red-700',
    PUBLISHED: 'bg-indigo-100 text-indigo-700',
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{video.title}</h2>
          <p className="text-gray-600 mt-1">{video.series.name}</p>
        </div>
        <div className="flex gap-2">
          <Badge className={statusColors[video.status] || 'bg-gray-100 text-gray-700'}>
            {video.status.replace('_', ' ')}
          </Badge>
          {video.videoUrl && (
            <>
              <Button variant="outline" asChild>
                <a href={video.videoUrl} download>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </a>
              </Button>
              <Button variant="outline">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Video</CardTitle>
          </CardHeader>
          <CardContent>
            {video.videoUrl ? (
              <VideoPlayer videoUrl={video.videoUrl} />
            ) : (
              <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">
                  {video.status === 'FAILED' 
                    ? `Generation failed: ${video.errorMessage || 'Unknown error'}`
                    : 'Video is being generated...'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Status</label>
              <p className="mt-1">
                <Badge className={statusColors[video.status] || 'bg-gray-100 text-gray-700'}>
                  {video.status.replace('_', ' ')}
                </Badge>
              </p>
            </div>
            
            {video.duration && (
              <div>
                <label className="text-sm font-medium text-gray-600">Duration</label>
                <p className="mt-1">{video.duration} seconds</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-600">Created</label>
              <p className="mt-1">{new Date(video.createdAt).toLocaleString()}</p>
            </div>

            {video.script && (
              <div>
                <label className="text-sm font-medium text-gray-600">Script</label>
                <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">{video.script}</p>
              </div>
            )}

            {video.errorMessage && (
              <div>
                <label className="text-sm font-medium text-red-600">Error</label>
                <p className="mt-1 text-sm text-red-600">{video.errorMessage}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

