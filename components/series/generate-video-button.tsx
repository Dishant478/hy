'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Play } from 'lucide-react'

export function GenerateVideoButton({ seriesId }: { seriesId: string }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seriesId }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate video')
      }

      router.refresh()
    } catch (error) {
      console.error('Error generating video:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handleGenerate}
      className="bg-purple-600 hover:bg-purple-700"
      disabled={isLoading}
    >
      <Play className="h-4 w-4 mr-2" />
      {isLoading ? 'Generating...' : 'Generate Video'}
    </Button>
  )
}

