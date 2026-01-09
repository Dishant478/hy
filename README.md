# 🎬 Faceless Video Generator SaaS

A complete faceless video generator SaaS similar to AutoShorts.ai. Create automated video series for TikTok, YouTube Shorts, and Instagram Reels without showing your face.

## 🚀 Features

- **AI-Powered Script Generation** - Using Groq API (Llama 3.3 70B)
- **Image Generation** - Using Replicate API (Flux Schnell)
- **Voice Synthesis** - Using Fish.audio or ElevenLabs
- **Video Assembly** - FFmpeg with Ken Burns effects and captions
- **Queue System** - BullMQ with Redis for background processing
- **Authentication** - NextAuth.js with Google OAuth and email
- **Dashboard** - Complete series and video management

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- Redis (for BullMQ queue)
- FFmpeg installed on your system
- API keys for:
  - Groq API
  - Replicate API
  - Fish.audio or ElevenLabs
  - AWS S3 or Cloudflare R2

## 🛠️ Installation

1. **Clone and install dependencies:**

```bash
npm install
```

2. **Set up environment variables:**

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for NextAuth
- `NEXTAUTH_URL` - Your app URL (e.g., http://localhost:3000)
- `GROQ_API_KEY` - Get from https://console.groq.com
- `REPLICATE_API_TOKEN` - Get from https://replicate.com
- `FISH_AUDIO_API_KEY` or `ELEVENLABS_API_KEY` - For TTS
- `S3_*` - Storage configuration (S3 or R2)
- `REDIS_URL` - Redis connection string

3. **Set up the database:**

```bash
npx prisma generate
npx prisma db push
```

4. **Install FFmpeg:**

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html and add to PATH

5. **Start Redis:**

```bash
# Using Docker
docker run -d -p 6379:6379 redis:latest

# Or install locally
# macOS: brew install redis && brew services start redis
# Ubuntu: sudo apt-get install redis-server && sudo systemctl start redis
```

6. **Run the development server:**

```bash
npm run dev
```

7. **Start the queue worker (in a separate terminal):**

Create a file `worker.ts` in the root:

```typescript
import { videoWorker } from './services/queue/video-queue'

console.log('Video generation worker started...')
```

Then run:
```bash
npx tsx worker.ts
```

Or use a process manager like PM2.

## 📁 Project Structure

```
├── app/                    # Next.js app router
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── auth/             # Auth components
│   ├── dashboard/        # Dashboard components
│   ├── series/           # Series components
│   └── videos/           # Video components
├── lib/                   # Utilities
├── services/              # Business logic
│   ├── ai/               # AI services
│   ├── video/             # Video processing
│   ├── storage/           # File storage
│   └── queue/             # Queue system
├── prisma/                # Database schema
└── types/                 # TypeScript types
```

## 🎯 Usage

1. **Create an account** at `/register` or sign in with Google
2. **Create a series** at `/series/new`:
   - Choose destination (Email, YouTube, TikTok)
   - Select content type
   - Choose voice, art style, and aspect ratio
   - Set language and duration preferences
3. **Generate videos** from your series page
4. **View and manage** videos in the dashboard

## 🔧 Configuration

### Content Types

- Urban Legends
- Scary Stories
- Motivational
- Interesting Facts
- History
- Philosophy
- Reddit Stories
- Bedtime Stories
- Mystery
- True Crime
- Custom (with your own prompt)

### Art Styles

- AUTOSHORTS V2 (default)
- LEGO
- COMIC BOOK
- DISNEY TOON
- REALISTIC
- ANIME
- CINEMATIC
- PIXEL_ART

### Aspect Ratios

- Vertical (9:16) - For TikTok, Instagram Reels
- Horizontal (16:9) - For YouTube Shorts
- Square (1:1) - For Instagram posts

## 🚢 Deployment

### Vercel (Frontend)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Railway/Render (Backend Worker)

1. Create a new service
2. Set build command: `npm install && npm run build`
3. Set start command: `npx tsx worker.ts`
4. Add environment variables
5. Deploy

### Database

Use Supabase, PlanetScale, or Railway for PostgreSQL.

### Storage

Use AWS S3 or Cloudflare R2 for file storage.

## 📝 Notes

- **FFmpeg** must be installed on the server where video assembly runs
- **Redis** is required for the queue system
- **API Rate Limits** - Implement rate limiting to avoid hitting API limits
- **Cost Optimization** - Estimated cost per video: ~$0.06-0.10
- **File Cleanup** - Temporary files are automatically cleaned up

## 🐛 Troubleshooting

### FFmpeg not found
- Ensure FFmpeg is installed and in your PATH
- For Vercel, use a serverless function with FFmpeg layer

### Redis connection errors
- Check REDIS_URL is correct
- Ensure Redis is running and accessible

### Video generation fails
- Check API keys are valid
- Verify storage credentials
- Check logs for specific errors

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

