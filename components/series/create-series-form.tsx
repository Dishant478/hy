'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Play, Volume2 } from 'lucide-react'
import { AVAILABLE_VOICES } from '@/services/ai/voice-generator'

const formSchema = z.object({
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
  durationMin: z.number(),
  durationMax: z.number(),
})

type FormValues = z.infer<typeof formSchema>

const CONTENT_TYPES = [
  { value: 'URBAN_LEGENDS', label: 'Urban Legends' },
  { value: 'SCARY_STORIES', label: 'Scary Stories' },
  { value: 'MOTIVATIONAL', label: 'Motivational' },
  { value: 'FACTS', label: 'Interesting Facts' },
  { value: 'HISTORY', label: 'History' },
  { value: 'PHILOSOPHY', label: 'Philosophy' },
  { value: 'REDDIT_STORIES', label: 'Reddit Stories' },
  { value: 'BEDTIME_STORIES', label: 'Bedtime Stories' },
  { value: 'MYSTERY', label: 'Mystery' },
  { value: 'TRUE_CRIME', label: 'True Crime' },
  { value: 'CUSTOM', label: 'Custom' },
]

const ART_STYLES = [
  { value: 'AUTOSHORTS_V2', label: 'AUTOSHORTS', image: '/art-styles/autoshorts-v2.jpg' },
  { value: 'LEGO', label: 'LEGO', image: '/art-styles/lego.jpg' },
  { value: 'COMIC_BOOK', label: 'COMIC BOOK', image: '/art-styles/comic-book.jpg' },
  { value: 'DISNEY_TOON', label: 'DISNEY TOON', image: '/art-styles/disney-toon.jpg' },
  { value: 'REALISTIC', label: 'REALISTIC', image: '/art-styles/realistic.jpg' },
  { value: 'ANIME', label: 'ANIME', image: '/art-styles/anime.jpg' },
]

const LANGUAGES = [
  { value: 'en-US', label: 'English US' },
  { value: 'en-GB', label: 'English UK' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },
  { value: 'de-DE', label: 'German' },
  { value: 'pt-BR', label: 'Portuguese' },
  { value: 'hi-IN', label: 'Hindi' },
]

const DURATIONS = [
  { value: '30-60', label: '30 to 60 seconds', min: 30, max: 60 },
  { value: '60-90', label: '60 to 90 seconds', min: 60, max: 90 },
]

export function CreateSeriesForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [playingVoice, setPlayingVoice] = useState<string | null>(null)
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      destination: 'EMAIL',
      contentType: 'URBAN_LEGENDS',
      voiceId: 'fable',
      artStyle: 'AUTOSHORTS_V2',
      aspectRatio: 'VERTICAL_9_16',
      language: 'en-US',
      durationMin: 60,
      durationMax: 90,
    },
  })
  
  const watchContentType = form.watch('contentType')
  
  const playVoicePreview = (voiceId: string, previewUrl: string) => {
    if (playingVoice === voiceId) {
      setPlayingVoice(null)
      return
    }
    setPlayingVoice(voiceId)
    const audio = new Audio(previewUrl)
    audio.play()
    audio.onended = () => setPlayingVoice(null)
  }
  
  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/series', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      
      if (!response.ok) throw new Error('Failed to create series')
      
      const series = await response.json()
      router.push(`/series/${series.id}`)
    } catch (error) {
      console.error('Error creating series:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-purple-600 mb-2">CREATE A SERIES</h1>
        <p className="text-gray-600">Schedule a series of Faceless Videos to post on auto-pilot.</p>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Step 1: Destination */}
          <Card>
            <CardContent className="pt-6">
              <Badge className="mb-4 bg-purple-100 text-purple-700">Step 1</Badge>
              <h2 className="text-xl font-semibold mb-2">Destination</h2>
              <p className="text-gray-500 text-sm mb-4">The account where your video series will be posted</p>
              
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select destination" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="EMAIL">Email Me Instead</SelectItem>
                        <SelectItem value="YOUTUBE">YouTube</SelectItem>
                        <SelectItem value="TIKTOK">TikTok</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          {/* Step 2: Content */}
          <Card>
            <CardContent className="pt-6">
              <Badge className="mb-4 bg-purple-100 text-purple-700">Step 2</Badge>
              <h2 className="text-xl font-semibold mb-2">Content</h2>
              <p className="text-gray-500 text-sm mb-4">What will your video series be about?</p>
              
              <FormField
                control={form.control}
                name="contentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Choose Content</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select content type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CONTENT_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {watchContentType === 'CUSTOM' && (
                <FormField
                  control={form.control}
                  name="customPrompt"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Custom Prompt</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what kind of videos you want to create..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              <Button type="button" variant="link" className="mt-2 text-purple-600">
                Show Sample
              </Button>
            </CardContent>
          </Card>
          
          {/* Step 3: Series Settings */}
          <Card>
            <CardContent className="pt-6">
              <Badge className="mb-4 bg-purple-100 text-purple-700">Step 3</Badge>
              <h2 className="text-xl font-semibold mb-2">Series Settings</h2>
              <p className="text-gray-500 text-sm mb-4">Preferences for every video in your series</p>
              
              {/* Narration Voice */}
              <FormField
                control={form.control}
                name="voiceId"
                render={({ field }) => (
                  <FormItem className="mb-6">
                    <FormLabel className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4" />
                      Narration Voice
                    </FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="space-y-2"
                      >
                        {AVAILABLE_VOICES.map((voice) => (
                          <div
                            key={voice.id}
                            className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:border-purple-300 ${
                              field.value === voice.id ? 'border-purple-500 bg-purple-50' : ''
                            }`}
                            onClick={() => field.onChange(voice.id)}
                          >
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value={voice.id} id={voice.id} />
                              <div>
                                <p className="font-medium">{voice.name}</p>
                                <p className="text-sm text-gray-500">{voice.description}</p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                playVoicePreview(voice.id, voice.previewUrl)
                              }}
                            >
                              <Play className={`w-4 h-4 ${playingVoice === voice.id ? 'text-purple-600' : ''}`} />
                            </Button>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Art Style */}
              <FormField
                control={form.control}
                name="artStyle"
                render={({ field }) => (
                  <FormItem className="mb-6">
                    <FormLabel>🎨 Art Style</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {ART_STYLES.map((style) => (
                          <div
                            key={style.value}
                            className={`relative cursor-pointer rounded-lg overflow-hidden border-2 ${
                              field.value === style.value
                                ? 'border-purple-500 ring-2 ring-purple-200'
                                : 'border-gray-200 hover:border-purple-300'
                            }`}
                            onClick={() => field.onChange(style.value)}
                          >
                            <div className="w-full h-16 bg-gradient-to-br from-purple-200 to-purple-400 flex items-center justify-center">
                              <span className="text-xs font-bold text-white">{style.label}</span>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 text-center">
                              {style.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Aspect Ratio */}
              <FormField
                control={form.control}
                name="aspectRatio"
                render={({ field }) => (
                  <FormItem className="mb-6">
                    <FormLabel>📐 Aspect Ratio</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        {[
                          { value: 'VERTICAL_9_16', label: 'Vertical (9:16)', icon: '📱' },
                          { value: 'HORIZONTAL_16_9', label: 'Horizontal (16:9)', icon: '🖥️' },
                          { value: 'SQUARE_1_1', label: 'Square (1:1)', icon: '⬜' },
                        ].map((ratio) => (
                          <Button
                            key={ratio.value}
                            type="button"
                            variant={field.value === ratio.value ? 'default' : 'outline'}
                            className={field.value === ratio.value ? 'bg-purple-600' : ''}
                            onClick={() => field.onChange(ratio.value)}
                          >
                            {ratio.icon} {ratio.label}
                          </Button>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Video Language */}
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem className="mb-6">
                    <FormLabel>🌐 Video Language</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LANGUAGES.map((lang) => (
                          <SelectItem key={lang.value} value={lang.value}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Duration Preference */}
              <FormField
                control={form.control}
                name="durationMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>⏱️ Duration Preference</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        const duration = DURATIONS.find((d) => d.value === value)
                        if (duration) {
                          form.setValue('durationMin', duration.min)
                          form.setValue('durationMax', duration.max)
                        }
                      }}
                      defaultValue="60-90"
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {DURATIONS.map((duration) => (
                          <SelectItem key={duration.value} value={duration.value}>
                            {duration.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          {/* Step 4: Create */}
          <Card>
            <CardContent className="pt-6">
              <Badge className="mb-4 bg-purple-100 text-purple-700">Step 4</Badge>
              <h2 className="text-xl font-semibold mb-2">Create</h2>
              <p className="text-gray-500 text-sm mb-4">
                You will be able to preview your upcoming videos before posting
              </p>
              
              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg"
                disabled={isLoading}
              >
                {isLoading ? 'CREATING...' : 'CREATE SERIES +'}
              </Button>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  )
}

