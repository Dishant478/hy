import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Film, Video, CheckCircle } from 'lucide-react'

interface StatsCardsProps {
  seriesCount: number
  videosCount: number
  completedVideos: number
}

export function StatsCards({ seriesCount, videosCount, completedVideos }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Series</CardTitle>
          <Film className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{seriesCount}</div>
          <p className="text-xs text-muted-foreground">Active video series</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
          <Video className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{videosCount}</div>
          <p className="text-xs text-muted-foreground">Videos created</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completedVideos}</div>
          <p className="text-xs text-muted-foreground">Ready to publish</p>
        </CardContent>
      </Card>
    </div>
  )
}

