import { 
  Plan, 
  ContentType, 
  ArtStyle, 
  AspectRatio, 
  Destination, 
  PostingSchedule, 
  VideoStatus 
} from '@prisma/client'

export interface ScriptScene {
  sceneNumber: number
  text: string
  duration: number
  imagePrompt: string
}

export interface GeneratedScript {
  title: string
  description: string
  scenes: ScriptScene[]
  totalDuration: number
}

export interface VoiceOption {
  id: string
  name: string
  description: string
  gender: 'male' | 'female'
  accent: string
  previewUrl: string
}

export interface Scene {
  imageUrl: string
  duration: number
  text: string
}

export type { Plan, ContentType, ArtStyle, AspectRatio, Destination, PostingSchedule, VideoStatus }

