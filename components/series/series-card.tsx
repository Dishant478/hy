import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Series } from '@prisma/client'
import { Video, Calendar } from 'lucide-react'

interface SeriesCardProps {
  series: Series & {
    videos: any[]
    _count: { videos: number }
  }
}

export function SeriesCard({ series }: SeriesCardProps) {
  const completedCount = series.videos.filter(v => v.status === 'COMPLETED').length

  return (
    <Link href={`/series/${series.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{series.name}</CardTitle>
            <Badge variant={series.isActive ? 'default' : 'secondary'}>
              {series.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4" />
              <span>{series._count.videos} videos</span>
              {completedCount > 0 && (
                <span className="text-green-600">({completedCount} ready)</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Created {new Date(series.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="pt-2">
              <span className="text-xs text-gray-500">Style: {series.artStyle}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

