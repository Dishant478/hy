import { VideoCard } from './video-card'
import { Video } from '@prisma/client'

interface VideoListProps {
  videos: (Video & {
    series: {
      id: string
      name: string
    }
  })[]
}

export function VideoList({ videos }: VideoListProps) {
  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No videos created yet</p>
        <p className="text-sm text-gray-400">Create a series to generate videos</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  )
}

