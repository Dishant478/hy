import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateScript } from '@/services/ai/script-generator'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const body = await request.json()
    
    // Find voice name
    const voice = AVAILABLE_VOICES.find(v => v.id === body.voiceId)
    
    // Create series
    const series = await prisma.series.create({
      data: {
        userId: session.user.id,
        name: `${body.contentType} Series`,
        contentType: body.contentType,
        customPrompt: body.customPrompt,
        voiceId: body.voiceId,
        voiceName: voice?.name || body.voiceId,
        artStyle: body.artStyle,
        aspectRatio: body.aspectRatio,
        language: body.language,
        durationMin: body.durationMin,
        durationMax: body.durationMax,
        destination: body.destination,
      },
    })
    
    // Generate first video script immediately
    try {
      const script = await generateScript(
        body.contentType,
        body.customPrompt,
        body.durationMin,
        body.durationMax,
        body.artStyle
      )
      
      // Create pending video
      await prisma.video.create({
        data: {
          seriesId: series.id,
          userId: session.user.id,
          title: script.title,
          script: script.scenes.map(s => s.text).join(' '),
          scenes: script.scenes,
          status: 'PENDING',
        },
      })
    } catch (error) {
      console.error('Error generating initial script:', error)
      // Continue even if script generation fails - user can generate it later
    }
    
    return NextResponse.json(series)
  } catch (error) {
    console.error('Error creating series:', error)
    return NextResponse.json(
      { error: 'Failed to create series' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const series = await prisma.series.findMany({
      where: { userId: session.user.id },
      include: {
        videos: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        _count: {
          select: { videos: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    
    return NextResponse.json(series)
  } catch (error) {
    console.error('Error fetching series:', error)
    return NextResponse.json(
      { error: 'Failed to fetch series' },
      { status: 500 }
    )
  }
}

// Import AVAILABLE_VOICES for voice lookup
import { AVAILABLE_VOICES } from '@/services/ai/voice-generator'

