import { videoWorker } from './services/queue/video-queue'

console.log('🎬 Video generation worker started...')
console.log('Listening for video generation jobs...')

// Handle worker events
videoWorker.on('completed', (job) => {
  console.log(`✅ Video ${job.data.videoId} generation completed`)
})

videoWorker.on('failed', (job, err) => {
  console.error(`❌ Video ${job?.data.videoId} generation failed:`, err)
})

videoWorker.on('error', (err) => {
  console.error('Worker error:', err)
})

// Keep the process alive
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing worker...')
  await videoWorker.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing worker...')
  await videoWorker.close()
  process.exit(0)
})

