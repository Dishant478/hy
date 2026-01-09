import { VoiceOption } from '@/types'

export const AVAILABLE_VOICES: VoiceOption[] = [
  {
    id: 'fable',
    name: 'Fable',
    description: 'Female, British',
    gender: 'female',
    accent: 'British',
    previewUrl: '/voices/fable-preview.mp3',
  },
  {
    id: 'nova',
    name: 'Nova',
    description: 'Female, American, Soft, Soothing',
    gender: 'female',
    accent: 'American',
    previewUrl: '/voices/nova-preview.mp3',
  },
  {
    id: 'shimmer',
    name: 'Shimmer',
    description: 'Female, American',
    gender: 'female',
    accent: 'American',
    previewUrl: '/voices/shimmer-preview.mp3',
  },
  {
    id: 'adam',
    name: 'Adam',
    description: 'Male, American, Deep',
    gender: 'male',
    accent: 'American',
    previewUrl: '/voices/adam-preview.mp3',
  },
  {
    id: 'echo',
    name: 'Echo',
    description: 'Male, American',
    gender: 'male',
    accent: 'American',
    previewUrl: '/voices/echo-preview.mp3',
  },
  {
    id: 'onyx',
    name: 'Onyx',
    description: 'Male, British, Deep',
    gender: 'male',
    accent: 'British',
    previewUrl: '/voices/onyx-preview.mp3',
  },
]

export async function generateVoice(
  text: string,
  voiceId: string
): Promise<Buffer> {
  // Using Fish.audio API
  if (process.env.FISH_AUDIO_API_KEY) {
    try {
      const response = await fetch('https://api.fish.audio/v1/tts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.FISH_AUDIO_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: voiceId,
          format: 'mp3',
        }),
      })
      
      if (!response.ok) {
        throw new Error(`Fish.audio API error: ${response.statusText}`)
      }
      
      const arrayBuffer = await response.arrayBuffer()
      return Buffer.from(arrayBuffer)
    } catch (error) {
      console.error('Fish.audio error:', error)
      // Fall through to ElevenLabs if available
    }
  }

  // Fallback to ElevenLabs if Fish.audio is not configured
  if (process.env.ELEVENLABS_API_KEY) {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_turbo_v2_5',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      }
    )
    
    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`)
    }
    
    const arrayBuffer = await response.arrayBuffer()
    return Buffer.from(arrayBuffer)
  }

  throw new Error('No TTS API configured. Please set FISH_AUDIO_API_KEY or ELEVENLABS_API_KEY')
}

