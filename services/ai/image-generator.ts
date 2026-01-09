import Replicate from 'replicate'

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
})

const ART_STYLE_PROMPTS: Record<string, string> = {
  AUTOSHORTS_V2: "digital art, cinematic lighting, highly detailed, professional illustration",
  LEGO: "made of LEGO bricks, LEGO minifigure style, plastic toy aesthetic",
  COMIC_BOOK: "comic book style, bold outlines, halftone dots, vibrant colors, Marvel comics aesthetic",
  DISNEY_TOON: "Disney animation style, 3D rendered, Pixar quality, expressive characters",
  REALISTIC: "photorealistic, 8K, ultra detailed, professional photography",
  ANIME: "anime style, Studio Ghibli inspired, detailed anime art, Japanese animation",
  CINEMATIC: "cinematic shot, movie scene, dramatic lighting, film grain, 35mm",
  PIXEL_ART: "pixel art style, 16-bit, retro video game aesthetic",
}

export async function generateImage(
  prompt: string,
  artStyle: string = 'AUTOSHORTS_V2',
  aspectRatio: '9:16' | '16:9' | '1:1' = '9:16'
): Promise<string> {
  const stylePrompt = ART_STYLE_PROMPTS[artStyle] || ART_STYLE_PROMPTS.AUTOSHORTS_V2
  const fullPrompt = `${prompt}, ${stylePrompt}, high quality, detailed`
  
  try {
    const output = await replicate.run(
      'black-forest-labs/flux-schnell',
      {
        input: {
          prompt: fullPrompt,
          aspect_ratio: aspectRatio,
          num_outputs: 1,
          output_format: 'webp',
          output_quality: 90,
        },
      }
    )
    
    // Returns array of image URLs
    if (Array.isArray(output) && output.length > 0) {
      return output[0] as string
    }
    
    throw new Error('No image URL returned from Replicate')
  } catch (error) {
    console.error('Image generation error:', error)
    throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function generateAllImages(
  scenes: Array<{ imagePrompt: string }>,
  artStyle: string,
  aspectRatio: '9:16' | '16:9' | '1:1'
): Promise<string[]> {
  // Generate images in parallel (max 3 at a time to avoid rate limits)
  const batchSize = 3
  const imageUrls: string[] = []
  
  for (let i = 0; i < scenes.length; i += batchSize) {
    const batch = scenes.slice(i, i + batchSize)
    const batchResults = await Promise.all(
      batch.map(scene => generateImage(scene.imagePrompt, artStyle, aspectRatio))
    )
    imageUrls.push(...batchResults)
    
    // Small delay between batches to avoid rate limits
    if (i + batchSize < scenes.length) {
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
  
  return imageUrls
}

