import { SeriesCard } from './series-card'
import { Series } from '@prisma/client'

interface SeriesListProps {
  series: (Series & {
    videos: any[]
    _count: { videos: number }
  })[]
}

export function SeriesList({ series }: SeriesListProps) {
  if (series.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No series created yet</p>
        <p className="text-sm text-gray-400">Create your first series to get started</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {series.map((s) => (
        <SeriesCard key={s.id} series={s} />
      ))}
    </div>
  )
}

