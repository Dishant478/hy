import { Queue, Worker, Job } from 'bullmq'
import { prisma } from '@/lib/prisma'
import { generateScript } from '@/services/ai/script-generator'
import { generateAllImages } from '@/services/ai/image-generator'
import { generateVoice } from '@/services/ai/voice-generator'
import { assembleVideo } from '@/services/video/video-assembler'
import { uploadToS3 } from '@/services/storage/s3'
import fs from 'fs/promises'
import path from 'path'

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
}

export const videoQueue = new Queue('video-generation', { connection })

interface VideoJobData {
  videoId: string
  seriesId: string
}

export const videoWorker = new Worker<VideoJobData>(
  'video-generation',
  async (job: Job<VideoJobData>) => {
    const { videoId } = job.data
    
    try {
      // Get video and series data
      const video = await prisma.video.findUnique({
        where: { id: videoId },
        include: { series: true },
      })
      
      if (!video) throw new Error('Video not found')
      
      const series = video.series
      const scenes = video.scenes as Array<{
        sceneNumber: number
        text: string
        duration: number
        imagePrompt: string
      }>
      
      // Step 1: Update status - Generating Audio
      await prisma.video.update({
        where: { id: videoId },
        data: { status: 'GENERATING_AUDIO' },
      })
      
      // Generate voice
      const fullScript = scenes.map(s => s.text).join(' ')
      const audioBuffer = await generateVoice(fullScript, series.voiceId)
      const audioUrl = await uploadToS3(audioBuffer, `audio/${videoId}.mp3`, 'audio/mpeg')
      
      await job.updateProgress(30)
      
      // Step 2: Update status - Generating Images
      await prisma.video.update({
        where: { id: videoId },
        data: { status: 'GENERATING_IMAGES' },
      })
      
      // Generate images
      const aspectRatioMap: Record<string, '9:16' | '16:9' | '1:1'> = {
        VERTICAL_9_16: '9:16',
        HORIZONTAL_16_9: '16:9',
        SQUARE_1_1: '1:1',
      }
      
      const imageUrls = await generateAllImages(
        scenes,
        series.artStyle,
        aspectRatioMap[series.aspectRatio]
      )
      
      await job.updateProgress(60)
      
      // Step 3: Update status - Assembling Video
      await prisma.video.update({
        where: { id: videoId },
        data: { status: 'ASSEMBLING_VIDEO' },
      })
      
      // Assemble video
      const outputPath = path.join(process.cwd(), 'tmp', `${videoId}.mp4`)
      await fs.mkdir(path.dirname(outputPath), { recursive: true })
      
      await assembleVideo({
        scenes: scenes.map((scene, index) => ({
          imageUrl: imageUrls[index],
          duration: scene.duration,
          text: scene.text,
        })),
        audioPath: audioUrl,
        outputPath,
        aspectRatio: aspectRatioMap[series.aspectRatio],
        addCaptions: true,
      })
      
      await job.updateProgress(90)
      
      // Upload final video
      const videoBuffer = await fs.readFile(outputPath)
      const videoUrl = await uploadToS3(videoBuffer, `videos/${videoId}.mp4`, 'video/mp4')
      
      // Generate thumbnail (first frame)
      const thumbnailUrl = imageUrls[0]
      
      // Update video with final URLs
      await prisma.video.update({
        where: { id: videoId },
        data: {
          status: 'COMPLETED',
          audioUrl,
          imageUrls,
          videoUrl,
          thumbnailUrl,
          duration: scenes.reduce((acc, s) => acc + s.duration, 0),
        },
      })
      
      await job.updateProgress(100)
      
      // Cleanup temp file
      try {
        await fs.unlink(outputPath)
      } catch (error) {
        // Ignore cleanup errors
      }
      
      return { success: true, videoUrl }
    } catch (error) {
      console.error('Video generation failed:', error)
      
      await prisma.video.update({
        where: { id: videoId },
        data: {
          status: 'FAILED',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        },
      })
      
      throw error
    }
  },
  { connection, concurrency: 2 }
)

// Add job to queue
export async function queueVideoGeneration(videoId: string, seriesId: string) {
  await videoQueue.add('generate', { videoId, seriesId }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
  })
}

