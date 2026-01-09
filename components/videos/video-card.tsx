import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Video } from '@prisma/client'
import { Play, Clock } from 'lucide-react'

interface VideoCardProps {
  video: Video & {
    series: {
      id: string
      name: string
    }
  }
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

export function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/videos/${video.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg line-clamp-2">{video.title}</CardTitle>
            <Badge className={statusColors[video.status] || 'bg-gray-100 text-gray-700'}>
              {video.status.replace('_', ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {video.thumbnailUrl ? (
              <div className="relative w-full h-48 bg-gray-200 rounded-lg overflow-hidden mb-2">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
                {video.videoUrl && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <Play className="h-12 w-12 text-white" />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center mb-2">
                <Play className="h-12 w-12 text-gray-400" />
              </div>
            )}
            
            <div className="text-sm text-gray-600">
              <p className="font-medium">{video.series.name}</p>
              {video.duration && (
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3" />
                  <span>{video.duration}s</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

