import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { queueVideoGeneration } from '@/services/queue/video-queue'
import { generateScript } from '@/services/ai/script-generator'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    const { seriesId } = body
    
    if (!seriesId) {
      return NextResponse.json({ error: 'Series ID required' }, { status: 400 })
    }
    
    // Get series
    const series = await prisma.series.findUnique({
      where: { id: seriesId, userId: session.user.id },
    })
    
    if (!series) {
      return NextResponse.json({ error: 'Series not found' }, { status: 404 })
    }
    
    // Generate script
    const script = await generateScript(
      series.contentType,
      series.customPrompt || undefined,
      series.durationMin,
      series.durationMax,
      series.artStyle
    )
    
    // Create video
    const video = await prisma.video.create({
      data: {
        seriesId: series.id,
        userId: session.user.id,
        title: script.title,
        script: script.scenes.map(s => s.text).join(' '),
        scenes: script.scenes,
        status: 'PENDING',
      },
    })
    
    // Queue video generation
    await queueVideoGeneration(video.id, series.id)
    
    return NextResponse.json(video)
  } catch (error) {
    console.error('Error generating video:', error)
    return NextResponse.json(
      { error: 'Failed to generate video' },
      { status: 500 }
    )
  }
}

