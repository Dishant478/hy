import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const s3Client = new S3Client({
  region: process.env.S3_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
  forcePathStyle: !!process.env.S3_ENDPOINT, // Required for Cloudflare R2
})

export async function uploadToS3(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<string> {
  const bucket = process.env.S3_BUCKET_NAME

  if (!bucket) {
    throw new Error('S3_BUCKET_NAME is not configured')
  }

  try {
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })

    await s3Client.send(command)

    // Return public URL
    if (process.env.S3_ENDPOINT) {
      // Cloudflare R2
      return `${process.env.S3_ENDPOINT}/${bucket}/${key}`
    } else {
      // AWS S3
      return `https://${bucket}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`
    }
  } catch (error) {
    console.error('S3 upload error:', error)
    throw new Error(`Failed to upload to S3: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

