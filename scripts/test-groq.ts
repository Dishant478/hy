/**
 * Simple script to test Groq API key
 * Run with: npx tsx scripts/test-groq.ts
 */

import Groq from 'groq-sdk'
import * as dotenv from 'dotenv'

dotenv.config()

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

async function testGroq() {
  try {
    console.log('🧪 Testing Groq API key...')
    
    if (!process.env.GROQ_API_KEY) {
      console.error('❌ GROQ_API_KEY not found in environment variables')
      process.exit(1)
    }

    console.log('✅ API key found:', process.env.GROQ_API_KEY.substring(0, 20) + '...')

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: 'Say "Hello, Groq API is working!" in one sentence.',
        },
      ],
      max_tokens: 50,
    })

    const message = response.choices[0]?.message?.content
    console.log('✅ API Response:', message)
    console.log('🎉 Groq API key is valid and working!')
  } catch (error: any) {
    console.error('❌ Error testing Groq API:')
    if (error.status === 401) {
      console.error('   Invalid API key. Please check your GROQ_API_KEY in .env')
    } else if (error.status === 429) {
      console.error('   Rate limit exceeded. Please try again later.')
    } else {
      console.error('   ', error.message)
    }
    process.exit(1)
  }
}

testGroq()

