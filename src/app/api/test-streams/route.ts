import { NextResponse } from 'next/server'

// Test video URLs that should work with Video.js
const TEST_STREAMS = {
  mp4: [
    {
      name: 'Big Buck Bunny (MP4)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      type: 'video/mp4',
      quality: '1080p',
      description: 'Open source test video from Blender Foundation'
    },
    {
      name: 'Elephants Dream (MP4)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      type: 'video/mp4',
      quality: '1080p',
      description: 'Open source test video from Blender Foundation'
    },
    {
      name: 'For Bigger Blazes (MP4)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      type: 'video/mp4',
      quality: '720p',
      description: 'Google test video'
    }
  ],
  hls: [
    {
      name: 'Tears of Steel (HLS)',
      url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
      type: 'application/x-mpegURL',
      quality: '1080p',
      description: 'Blender Foundation test HLS stream'
    },
    {
      name: 'Sintel (HLS)',
      url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
      type: 'application/x-mpegURL',
      quality: '720p',
      description: 'Bitmovin test HLS stream'
    }
  ]
}

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      message: 'Test streams for Video.js debugging',
      timestamp: new Date().toISOString(),
      streams: TEST_STREAMS,
      usage: {
        description: 'These are known working video URLs for testing Video.js player',
        mp4Count: TEST_STREAMS.mp4.length,
        hlsCount: TEST_STREAMS.hls.length,
        watchUrl: '/watch?url={STREAM_URL}&title={TITLE}&type={video/mp4|application/x-mpegURL}&hls={true|false}',
        examples: [
          `/watch?url=${encodeURIComponent(TEST_STREAMS.mp4[0].url)}&title=${encodeURIComponent(TEST_STREAMS.mp4[0].name)}&type=video/mp4&hls=false`,
          `/watch?url=${encodeURIComponent(TEST_STREAMS.hls[0].url)}&title=${encodeURIComponent(TEST_STREAMS.hls[0].name)}&type=application/x-mpegURL&hls=true`
        ]
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'API error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
