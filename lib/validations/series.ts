import { z } from 'zod'

export const createSeriesSchema = z.object({
  destination: z.enum(['EMAIL', 'YOUTUBE', 'TIKTOK']),
  contentType: z.enum([
    'URBAN_LEGENDS',
    'SCARY_STORIES',
    'MOTIVATIONAL',
    'FACTS',
    'HISTORY',
    'PHILOSOPHY',
    'REDDIT_STORIES',
    'BEDTIME_STORIES',
    'MYSTERY',
    'TRUE_CRIME',
    'CUSTOM',
  ]),
  customPrompt: z.string().optional(),
  voiceId: z.string(),
  artStyle: z.enum([
    'AUTOSHORTS_V2',
    'LEGO',
    'COMIC_BOOK',
    'DISNEY_TOON',
    'REALISTIC',
    'ANIME',
  ]),
  aspectRatio: z.enum(['VERTICAL_9_16', 'HORIZONTAL_16_9', 'SQUARE_1_1']),
  language: z.string(),
  durationMin: z.number().min(30).max(300),
  durationMax: z.number().min(30).max(300),
})

export type CreateSeriesInput = z.infer<typeof createSeriesSchema>

