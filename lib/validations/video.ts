import { z } from 'zod'

export const generateVideoSchema = z.object({
  seriesId: z.string().cuid(),
})

export type GenerateVideoInput = z.infer<typeof generateVideoSchema>

