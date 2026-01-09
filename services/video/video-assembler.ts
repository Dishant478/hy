import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { Scene } from '@/types'

const execAsync = promisify(exec)

interface AssembleOptions {
  scenes: Scene[]
  audioPath: string
  outputPath: string
  aspectRatio: '9:16' | '16:9' | '1:1'
  addCaptions: boolean
  captionsPath?: string
}

// Get dimensions based on aspect ratio
function getDimensions(aspectRatio: string): { width: number; height: number } {
  switch (aspectRatio) {
    case '9:16':
      return { width: 1080, height: 1920 }
    case '16:9':
      return { width: 1920, height: 1080 }
    case '1:1':
      return { width: 1080, height: 1080 }
    default:
      return { width: 1080, height: 1920 }
  }
}

// Apply Ken Burns effect to a single image
async function applyKenBurns(
  imagePath: string,
  outputPath: string,
  duration: number,
  dimensions: { width: number; height: number }
): Promise<void> {
  const { width, height } = dimensions
  
  // Randomly choose effect type
  const effects = [
    // Zoom in to center
    `zoompan=z='min(zoom+0.0015,1.5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${duration * 25}:s=${width}x${height}:fps=25`,
    // Zoom out from center
    `zoompan=z='if(lte(zoom,1.0),1.5,max(1.001,zoom-0.0015))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${duration * 25}:s=${width}x${height}:fps=25`,
    // Pan left to right
    `zoompan=z='1.2':x='if(lte(on,1),0,min(x+4,iw-iw/zoom))':y='ih/2-(ih/zoom/2)':d=${duration * 25}:s=${width}x${height}:fps=25`,
    // Pan right to left
    `zoompan=z='1.2':x='if(lte(on,1),iw,max(x-4,0))':y='ih/2-(ih/zoom/2)':d=${duration * 25}:s=${width}x${height}:fps=25`,
  ]
  
  const effect = effects[Math.floor(Math.random() * effects.length)]
  
  const cmd = `ffmpeg -loop 1 -i "${imagePath}" -vf "${effect}" -t ${duration} -pix_fmt yuv420p -c:v libx264 -preset fast "${outputPath}" -y`
  
  await execAsync(cmd)
}

// Generate ASS subtitle file for animated captions
async function generateCaptions(
  scenes: Scene[],
  outputPath: string,
  dimensions: { width: number; height: number }
): Promise<void> {
  const { width, height } = dimensions
  
  let assContent = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,48,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,3,2,2,10,10,${Math.floor(height * 0.85)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`

  let currentTime = 0
  
  for (const scene of scenes) {
    const startTime = formatASSTime(currentTime)
    const endTime = formatASSTime(currentTime + scene.duration)
    
    // Word wrap the text
    const wrappedText = scene.text.replace(/(.{40,}?)\s/g, '$1\\N')
    
    assContent += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${wrappedText}\n`
    
    currentTime += scene.duration
  }
  
  await fs.writeFile(outputPath, assContent)
}

function formatASSTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  const centisecs = Math.floor((seconds % 1) * 100)
  
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centisecs).padStart(2, '0')}`
}

export async function assembleVideo(options: AssembleOptions): Promise<string> {
  const { scenes, audioPath, outputPath, aspectRatio, addCaptions } = options
  const dimensions = getDimensions(aspectRatio)
  
  const tempDir = path.join(process.cwd(), 'tmp', uuidv4())
  await fs.mkdir(tempDir, { recursive: true })
  
  try {
    // 1. Download and process each image with Ken Burns
    const clipPaths: string[] = []
    
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i]
      const imagePath = path.join(tempDir, `image_${i}.jpg`)
      const clipPath = path.join(tempDir, `clip_${i}.mp4`)
      
      // Download image
      const imageResponse = await fetch(scene.imageUrl)
      if (!imageResponse.ok) {
        throw new Error(`Failed to download image: ${scene.imageUrl}`)
      }
      const imageBuffer = Buffer.from(await imageResponse.arrayBuffer())
      await fs.writeFile(imagePath, imageBuffer)
      
      // Apply Ken Burns effect
      await applyKenBurns(imagePath, clipPath, scene.duration, dimensions)
      
      clipPaths.push(clipPath)
    }
    
    // 2. Create concat file
    const concatFilePath = path.join(tempDir, 'concat.txt')
    const concatContent = clipPaths.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n')
    await fs.writeFile(concatFilePath, concatContent)
    
    // 3. Concatenate all clips
    const combinedPath = path.join(tempDir, 'combined.mp4')
    await execAsync(`ffmpeg -f concat -safe 0 -i "${concatFilePath}" -c copy "${combinedPath}" -y`)
    
    // 4. Generate captions if needed
    let captionsPath: string | undefined
    if (addCaptions) {
      captionsPath = path.join(tempDir, 'captions.ass')
      await generateCaptions(scenes, captionsPath, dimensions)
    }
    
    // 5. Download audio if it's a URL
    let localAudioPath = audioPath
    if (audioPath.startsWith('http')) {
      localAudioPath = path.join(tempDir, 'audio.mp3')
      const audioResponse = await fetch(audioPath)
      if (!audioResponse.ok) {
        throw new Error(`Failed to download audio: ${audioPath}`)
      }
      const audioBuffer = Buffer.from(await audioResponse.arrayBuffer())
      await fs.writeFile(localAudioPath, audioBuffer)
    }
    
    // 6. Add audio and captions
    let finalCmd = `ffmpeg -i "${combinedPath}" -i "${localAudioPath}"`
    
    if (addCaptions && captionsPath) {
      finalCmd += ` -vf "ass=${captionsPath.replace(/\\/g, '/')}"`
    }
    
    finalCmd += ` -c:v libx264 -c:a aac -map 0:v -map 1:a -shortest "${outputPath}" -y`
    
    await execAsync(finalCmd)
    
    return outputPath
  } finally {
    // Cleanup temp directory
    try {
      await fs.rm(tempDir, { recursive: true, force: true })
    } catch (error) {
      console.error('Failed to cleanup temp directory:', error)
    }
  }
}

