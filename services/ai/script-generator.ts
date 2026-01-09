import Groq from 'groq-sdk'
import { GeneratedScript, ScriptScene } from '@/types'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const CONTENT_TYPE_PROMPTS: Record<string, string> = {
  URBAN_LEGENDS: "Create a chilling urban legend story that feels real and unsettling",
  SCARY_STORIES: "Write a terrifying short horror story with a shocking twist",
  MOTIVATIONAL: "Create an inspiring motivational story with a powerful life lesson",
  FACTS: "Present fascinating and surprising facts that most people don't know",
  HISTORY: "Tell an intriguing historical story about a lesser-known event",
  PHILOSOPHY: "Explore a deep philosophical concept through a relatable story",
  REDDIT_STORIES: "Write a compelling story in the style of popular Reddit posts",
  BEDTIME_STORIES: "Create a calming, gentle bedtime story suitable for all ages",
  MYSTERY: "Write an intriguing mystery story that keeps viewers guessing",
  TRUE_CRIME: "Tell a true crime story focusing on the investigation and mystery",
}

const ART_STYLE_MAP: Record<string, string> = {
  AUTOSHORTS_V2: "cinematic",
  LEGO: "LEGO brick style",
  COMIC_BOOK: "comic book style",
  DISNEY_TOON: "Disney animation style",
  REALISTIC: "photorealistic",
  ANIME: "anime style",
  CINEMATIC: "cinematic",
  PIXEL_ART: "pixel art style",
}

export async function generateScript(
  contentType: string,
  customPrompt?: string,
  durationMin: number = 60,
  durationMax: number = 90,
  artStyle: string = "AUTOSHORTS_V2"
): Promise<GeneratedScript> {
  const basePrompt = customPrompt || CONTENT_TYPE_PROMPTS[contentType] || CONTENT_TYPE_PROMPTS.FACTS
  const styleDescription = ART_STYLE_MAP[artStyle] || "cinematic"
  
  const prompt = `You are a viral short-form video scriptwriter. ${basePrompt}

Create a script for a ${durationMin}-${durationMax} second faceless video.

RULES:
- Total duration must be between ${durationMin}-${durationMax} seconds
- Split into 5-8 scenes
- Each scene should be 8-15 seconds of narration
- Write in a captivating, hook-driven style
- Start with a strong hook in the first 3 seconds
- Include a twist or surprising element
- End with impact

Return ONLY valid JSON in this exact format:
{
  "title": "Catchy video title for YouTube/TikTok",
  "description": "Short description with hashtags",
  "scenes": [
    {
      "sceneNumber": 1,
      "text": "Narration text for this scene",
      "duration": 10,
      "imagePrompt": "Detailed prompt for AI image generation: ${styleDescription} style, [describe the scene visually with mood, lighting, composition]"
    }
  ],
  "totalDuration": 75
}

IMPORTANT: 
- imagePrompt must be detailed and include the art style: "${styleDescription}"
- Each imagePrompt should describe a unique visual that matches the narration
- Maintain visual consistency across scenes (same characters, setting style)`

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 2000,
    })

    const content = response.choices[0]?.message?.content || ''
    
    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Failed to parse script response')
    }
    
    const parsed = JSON.parse(jsonMatch[0]) as GeneratedScript
    
    // Validate structure
    if (!parsed.scenes || !Array.isArray(parsed.scenes)) {
      throw new Error('Invalid script structure: missing scenes array')
    }
    
    return parsed
  } catch (error) {
    console.error('Script generation error:', error)
    throw new Error(`Failed to generate script: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

