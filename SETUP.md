# 🚀 Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/faceless_videos"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"

# Google OAuth (optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# AI APIs
GROQ_API_KEY="your-groq-api-key"
REPLICATE_API_TOKEN="your-replicate-token"
FISH_AUDIO_API_KEY="your-fish-audio-key"

# Storage (AWS S3 or Cloudflare R2)
S3_BUCKET_NAME="your-bucket-name"
S3_REGION="us-east-1"
S3_ACCESS_KEY_ID="your-access-key"
S3_SECRET_ACCESS_KEY="your-secret-key"
S3_ENDPOINT="" # Leave empty for AWS S3, set for Cloudflare R2

# Redis
REDIS_URL="redis://localhost:6379"
REDIS_HOST="localhost"
REDIS_PORT="6379"
```

## Step 3: Setup Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push
```

## Step 4: Install FFmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt-get update && sudo apt-get install -y ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html

## Step 5: Start Redis

**Using Docker:**
```bash
docker run -d -p 6379:6379 redis:latest
```

**Or install locally:**
- macOS: `brew install redis && brew services start redis`
- Ubuntu: `sudo apt-get install redis-server && sudo systemctl start redis`

## Step 6: Run the Application

**Terminal 1 - Next.js Dev Server:**
```bash
npm run dev
```

**Terminal 2 - Queue Worker:**
```bash
npm run worker
```

## Step 7: Access the Application

Open http://localhost:3000 in your browser.

## 🔑 Getting API Keys

### Groq API (Free Tier)
1. Go to https://console.groq.com
2. Sign up for free
3. Create an API key
4. Add to `.env` as `GROQ_API_KEY`

### Replicate API
1. Go to https://replicate.com
2. Sign up
3. Get your API token
4. Add to `.env` as `REPLICATE_API_TOKEN`

### Fish.audio API
1. Go to https://fish.audio
2. Sign up
3. Get your API key
4. Add to `.env` as `FISH_AUDIO_API_KEY`

### Storage (Cloudflare R2 - Recommended)
1. Go to Cloudflare Dashboard
2. Create R2 bucket
3. Get API credentials
4. Add to `.env`:
   - `S3_BUCKET_NAME`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
   - `S3_ENDPOINT` (from R2 dashboard)
   - `S3_REGION` (can be any value for R2)

## ✅ Verification Checklist

- [ ] Dependencies installed
- [ ] `.env` file created with all keys
- [ ] Database connected and schema pushed
- [ ] FFmpeg installed and in PATH
- [ ] Redis running
- [ ] Next.js dev server running
- [ ] Queue worker running
- [ ] Can access http://localhost:3000
- [ ] Can create an account
- [ ] Can create a series
- [ ] Can generate a video

## 🐛 Common Issues

### "FFmpeg not found"
- Ensure FFmpeg is installed: `ffmpeg -version`
- Add to PATH if needed

### "Redis connection failed"
- Check Redis is running: `redis-cli ping` (should return PONG)
- Verify REDIS_URL in `.env`

### "Database connection failed"
- Check DATABASE_URL is correct
- Ensure PostgreSQL is running
- Run `npx prisma db push` again

### "API key errors"
- Verify all API keys are correct
- Check API key permissions/limits
- Some APIs require credit card even for free tier

## 📚 Next Steps

1. Create your first series
2. Generate a test video
3. Customize content types and art styles
4. Set up production deployment
5. Configure payment/subscription system (if needed)

