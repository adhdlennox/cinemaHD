import { NextRequest, NextResponse } from 'next/server'
import { StreamSearchRequest, StreamSearchResponse, StreamType, StreamProvider } from '@/types/streaming'

// Simplified provider configurations
const PROVIDERS = {
  [StreamProvider.FMOVIES]: { name: 'FMovies', priority: 9, movies: true, tv: true },
  [StreamProvider.M4UFREE]: { name: 'M4uFree', priority: 8, movies: true, tv: true },
  [StreamProvider.SMASHYSTREAM]: { name: 'SmashyStream', priority: 9, movies: true, tv: true },
  [StreamProvider.YESMOVIES]: { name: 'YesMovies', priority: 8, movies: true, tv: true },
  [StreamProvider.GOMOVIES]: { name: 'GoMovies', priority: 8, movies: true, tv: true },
  [StreamProvider.HD4MOVIES]: { name: 'HD4Movies', priority: 8, movies: true, tv: false },
  [StreamProvider.AZMOVIES]: { name: 'AZMovies', priority: 8, movies: true, tv: false },
  [StreamProvider.WATCHSERIES]: { name: 'WatchSeries', priority: 8, movies: false, tv: true },
  [StreamProvider.WATCHEPISODES]: { name: 'WatchEpisodes', priority: 8, movies: false, tv: true },
  [StreamProvider.T1337X]: { name: '1337x', priority: 8, movies: true, tv: true },
  [StreamProvider.RARBG]: { name: 'RARBG', priority: 8, movies: true, tv: true },
  [StreamProvider.YTS]: { name: 'YTS', priority: 8, movies: true, tv: false },
  [StreamProvider.EZTV]: { name: 'EZTV', priority: 8, movies: false, tv: true },
  [StreamProvider.STREAMTAPE]: { name: 'StreamTape', priority: 7, movies: true, tv: true },
  [StreamProvider.MIXDROP]: { name: 'MixDrop', priority: 7, movies: true, tv: true },
  [StreamProvider.GOOGLEDRIVE]: { name: 'GoogleDrive', priority: 8, movies: true, tv: true },
  [StreamProvider.REALDEBRID]: { name: 'RealDebrid', priority: 10, movies: true, tv: true },
  [StreamProvider.ALLDEBRID]: { name: 'AllDebrid', priority: 10, movies: true, tv: true },
  [StreamProvider.PREMIUMIZE]: { name: 'Premiumize', priority: 10, movies: true, tv: true }
}

// Valid test video URLs for different qualities
const TEST_VIDEOS = {
  // Big Buck Bunny (Blender Foundation) - Open Source Test Videos
  mp4: {
    '2160p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    '1080p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    '720p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    '480p': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
  },
  // HLS streams (using test streams that should work)
  hls: {
    '1080p': 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    '720p': 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    '480p': 'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8'
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  
  try {
    const body: StreamSearchRequest = await request.json()
    
    // Basic validation
    if (!body?.tmdbId || !body?.title || !body?.type) {
      return NextResponse.json({
        success: false,
        message: 'Missing required fields: tmdbId, title, type',
        sources: [],
        totalFound: 0,
        searchTime: Date.now() - startTime
      }, { status: 400 })
    }

    // TV episode validation
    if (body.type === StreamType.TV_EPISODE && (!body.seasonNumber || !body.episodeNumber)) {
      return NextResponse.json({
        success: false,
        message: 'Season and episode numbers required for TV episodes',
        sources: [],
        totalFound: 0,
        searchTime: Date.now() - startTime
      }, { status: 400 })
    }

    console.log(`🔍 Searching streams for: ${body.title} (${body.type})`)
    
    // Generate sources synchronously
    const sources = generateMockSources(body)
    const searchTime = Date.now() - startTime

    console.log(`✅ Found ${sources.length} streams in ${searchTime}ms`)

    return NextResponse.json({
      success: true,
      sources,
      totalFound: sources.length,
      searchTime
    })
    
  } catch (error) {
    console.error('Stream search error:', error)
    
    return NextResponse.json({
      success: false,
      sources: [],
      totalFound: 0,
      searchTime: Date.now() - startTime,
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    }, { status: 500 })
  }
}

function generateMockSources(request: StreamSearchRequest) {
  const sources = []
  const timestamp = Date.now()
  
  // Get compatible providers
  const compatibleProviders = Object.entries(PROVIDERS).filter(([_, config]) => {
    return request.type === StreamType.MOVIE ? config.movies : config.tv
  })

  // Helper function to get a valid test video URL
  const getTestVideoUrl = (quality: string, isHLS: boolean) => {
    if (isHLS) {
      // Get HLS stream based on quality
      if (quality.includes('1080p') || quality.includes('2160p')) {
        return TEST_VIDEOS.hls['1080p']
      } else if (quality.includes('720p')) {
        return TEST_VIDEOS.hls['720p']
      } else {
        return TEST_VIDEOS.hls['480p']
      }
    } else {
      // Get MP4 based on quality
      if (quality.includes('2160p') || quality.includes('4K')) {
        return TEST_VIDEOS.mp4['2160p']
      } else if (quality.includes('1080p')) {
        return TEST_VIDEOS.mp4['1080p']
      } else if (quality.includes('720p')) {
        return TEST_VIDEOS.mp4['720p']
      } else {
        return TEST_VIDEOS.mp4['480p']
      }
    }
  }

  // Generate sources based on type
  if (request.type === StreamType.MOVIE) {
    const qualities = [
      { res: '2160p', source: 'BluRay', codec: 'x265', audio: 'Atmos', priority: 10 },
      { res: '1080p', source: 'WEB-DL', codec: 'x264', audio: '5.1CH', priority: 9 },
      { res: '720p', source: 'BluRay', codec: 'x265', audio: '5.1CH', priority: 8 },
      { res: '480p', source: 'HDTV', codec: 'x264', audio: '', priority: 6 }
    ]

    // Add CAM if not excluded
    if (!request.excludeCam) {
      qualities.push({ res: '480p', source: 'CAM-TS', codec: '', audio: '', priority: 2 })
    }

    compatibleProviders.slice(0, 8).forEach(([providerKey, config], providerIndex) => {
      qualities.forEach((quality, qualityIndex) => {
        // Skip non-HD if HD only
        if (request.hdOnly && parseInt(quality.res) < 720) return

        const isHD = parseInt(quality.res) >= 720
        const isCam = quality.source === 'CAM-TS'
        const isHLS = ['FMOVIES', 'SMASHYSTREAM', 'STREAMTAPE'].includes(providerKey)

        const qualityStr = isCam 
          ? `CAM-${quality.res}`
          : `${quality.res} (${quality.source})${quality.codec ? ` (${quality.codec})` : ''}${quality.audio ? ` (${quality.audio})` : ''}`

        // Get a valid test video URL
        const streamUrl = getTestVideoUrl(quality.res, isHLS)

        sources.push({
          id: `${providerKey}-${timestamp}-${qualityIndex}`,
          name: `${request.title} (${request.year || '2024'}) ${quality.res} ${quality.source}${quality.codec ? ` ${quality.codec}` : ''}${quality.audio ? ` ${quality.audio}` : ''}`,
          url: streamUrl,
          quality: qualityStr,
          type: request.type,
          provider: config.name,
          isWorking: true,
          isHLS,
          isCam,
          isHD,
          isDirectLink: !isHLS,
          isTorrent: ['1337x', 'RARBG', 'YTS'].includes(config.name),
          isDebrid: ['RealDebrid', 'AllDebrid', 'Premiumize'].includes(config.name),
          addedAt: new Date(),
          priority: config.priority + (isHD ? 1 : 0) - (isCam ? 3 : 0)
        })
      })
    })
  } else if (request.type === StreamType.TV_EPISODE) {
    const episodeStr = `S${request.seasonNumber?.toString().padStart(2, '0')}E${request.episodeNumber?.toString().padStart(2, '0')}`
    
    const qualities = [
      { res: '1080p', source: 'WEB-DL', codec: 'x265', audio: '5.1CH', priority: 9 },
      { res: '720p', source: 'HDTV', codec: 'x264', audio: '', priority: 8 },
      { res: '480p', source: 'WEB-DL', codec: 'x264', audio: '', priority: 6 }
    ]

    compatibleProviders.slice(0, 6).forEach(([providerKey, config], providerIndex) => {
      qualities.forEach((quality, qualityIndex) => {
        // Skip non-HD if HD only
        if (request.hdOnly && parseInt(quality.res) < 720) return

        const isHD = parseInt(quality.res) >= 720
        const isHLS = ['WATCHSERIES', 'SMASHYSTREAM'].includes(providerKey)

        const qualityStr = `${quality.res} (${quality.source})${quality.codec ? ` (${quality.codec})` : ''}${quality.audio ? ` (${quality.audio})` : ''}`

        // Get a valid test video URL
        const streamUrl = getTestVideoUrl(quality.res, isHLS)

        sources.push({
          id: `${providerKey}-${timestamp}-${qualityIndex}`,
          name: `${request.title} ${episodeStr} ${quality.res} ${quality.source}${quality.codec ? ` ${quality.codec}` : ''}${quality.audio ? ` ${quality.audio}` : ''}`,
          url: streamUrl,
          quality: qualityStr,
          type: request.type,
          provider: config.name,
          isWorking: true,
          isHLS,
          isCam: false,
          isHD,
          isDirectLink: !isHLS,
          isTorrent: ['EZTV', 'RARBG', '1337x'].includes(config.name),
          addedAt: new Date(),
          priority: config.priority + (isHD ? 1 : 0)
        })
      })
    })
  }

  // Sort by priority
  sources.sort((a, b) => {
    if (a.priority !== b.priority) return b.priority - a.priority
    if (a.isHD !== b.isHD) return a.isHD ? -1 : 1
    if (a.isCam !== b.isCam) return a.isCam ? 1 : -1
    return 0
  })

  return sources
}

export async function GET() {
  try {
    const providerCount = Object.keys(PROVIDERS).length
    const providerNames = Object.values(PROVIDERS).map(p => p.name)
    
    return NextResponse.json({
      success: true,
      message: 'Stream Search API is running (with valid test videos)',
      timestamp: new Date().toISOString(),
      providers: providerNames,
      providerCount,
      features: [
        `${providerCount} core stream providers`,
        'Fast synchronous stream generation',
        'Quality classification (4K, 1080p, 720p, CAM)',
        'Smart filtering (HD Only, Exclude CAM)',
        'Episode-specific searching for TV shows',
        'HLS and direct link support',
        'Valid test video URLs for development'
      ],
      testVideos: {
        mp4Sources: Object.keys(TEST_VIDEOS.mp4).length,
        hlsSources: Object.keys(TEST_VIDEOS.hls).length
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
