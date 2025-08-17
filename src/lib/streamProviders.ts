import { StreamSource, StreamProvider, StreamType, StreamSearchRequest, QualityClassification } from '@/types/streaming'

// HTTP Client for provider requests
class HttpClient {
  private static instance: HttpClient
  
  static getInstance(): HttpClient {
    if (!this.instance) {
      this.instance = new HttpClient()
    }
    return this.instance
  }

  async get(url: string, headers: Record<string, string> = {}): Promise<string> {
    const defaultHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      ...headers
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: defaultHeaders,
        cache: 'no-cache'
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.text()
    } catch (error) {
      console.warn(`HTTP GET failed for ${url}:`, error)
      throw error
    }
  }

  async post(url: string, data: string, headers: Record<string, string> = {}): Promise<string> {
    const defaultHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
      ...headers
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: defaultHeaders,
        body: data,
        cache: 'no-cache'
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return await response.text()
    } catch (error) {
      console.warn(`HTTP POST failed for ${url}:`, error)
      throw error
    }
  }
}

// Utility functions for title processing
export class TitleHelper {
  static clean(title: string, separator: string = ""): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s]/gi, separator)
      .replace(/\s+/g, separator)
      .replace(new RegExp(`${separator}+`, 'g'), separator)
      .trim()
  }

  static formatForSearch(title: string, year?: string): string {
    let searchTitle = title
      .toLowerCase()
      .replace(/[^\w\s]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    
    if (year) {
      searchTitle += ` ${year}`
    }
    
    return searchTitle
  }

  static formatForUrl(title: string, separator: string = '-'): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, separator)
      .replace(new RegExp(`${separator}+`, 'g'), separator)
      .trim()
  }
}

// Regular expression utilities
export class RegexHelper {
  static extract(content: string, pattern: string, group: number = 1): string {
    try {
      const regex = new RegExp(pattern, 'i')
      const match = content.match(regex)
      return match?.[group] || ''
    } catch (error) {
      console.warn('Regex extraction failed:', error)
      return ''
    }
  }

  static extractAll(content: string, pattern: string): string[] {
    try {
      const regex = new RegExp(pattern, 'gi')
      return content.match(regex) || []
    } catch (error) {
      console.warn('Regex extraction failed:', error)
      return []
    }
  }
}

// Quality classification system
export class QualityClassifier {
  static classify(title: string, url: string = ''): QualityClassification {
    const titleLower = title.toLowerCase()
    const urlLower = url.toLowerCase()
    
    const classification: QualityClassification = {
      isCam: false,
      isHD: false
    }

    // CAM/Low quality detection
    const camKeywords = ['cam', 'ts', 'tc', 'telecine', 'telesync', 'hdcam', 'cam-rip']
    classification.isCam = camKeywords.some(keyword => titleLower.includes(keyword))

    // Resolution detection
    const resolutions = titleLower.match(/(\d{3,4}p?)/g)
    if (resolutions) {
      const resolution = resolutions[resolutions.length - 1]
      classification.resolution = resolution.includes('p') ? resolution : resolution + 'p'
      
      const resValue = parseInt(resolution)
      classification.isHD = resValue >= 720
    }

    // 4K/2K detection
    if (titleLower.includes('4k') || titleLower.includes('2160p') || titleLower.includes('uhd')) {
      classification.resolution = '4K'
      classification.isHD = true
    } else if (titleLower.includes('2k') || titleLower.includes('1440p')) {
      classification.resolution = '2K'
      classification.isHD = true
    }

    // Source type detection
    const sources = [
      { keywords: ['web-dl', 'webdl', 'web dl'], type: 'WEB-DL' },
      { keywords: ['hdtv'], type: 'HDTV' },
      { keywords: ['bluray', 'blu-ray', 'bdrip', 'bd-rip'], type: 'BluRay' },
      { keywords: ['brrip', 'br-rip'], type: 'BRRIP' },
      { keywords: ['hdrip', 'hd-rip'], type: 'HDRIP' },
      { keywords: ['dvdrip', 'dvd-rip'], type: 'DVDRIP' },
      { keywords: ['webrip', 'web-rip'], type: 'WEBRIP' }
    ]

    for (const source of sources) {
      if (source.keywords.some(keyword => titleLower.includes(keyword))) {
        classification.source = source.type
        break
      }
    }

    // Codec detection
    if (titleLower.includes('x265') || titleLower.includes('hevc') || titleLower.includes('h.265')) {
      classification.codec = 'x265'
    } else if (titleLower.includes('x264') || titleLower.includes('h.264') || titleLower.includes('avc')) {
      classification.codec = 'x264'
    }

    // Audio detection
    const audioPatterns = [
      { pattern: /7\.1|7ch/i, type: '7.1CH' },
      { pattern: /5\.1|5ch/i, type: '5.1CH' },
      { pattern: /atmos/i, type: 'Atmos' },
      { pattern: /truehd/i, type: 'TrueHD' },
      { pattern: /dts/i, type: 'DTS' }
    ]

    for (const audio of audioPatterns) {
      if (audio.pattern.test(titleLower)) {
        classification.audioChannels = audio.type
        break
      }
    }

    // Bit depth detection
    if (titleLower.includes('10bit') || titleLower.includes('10-bit')) {
      classification.bitDepth = '10Bit'
    }

    return classification
  }

  static formatQuality(classification: QualityClassification): string {
    let quality = classification.resolution || '480p'
    
    if (classification.isCam) {
      quality = `CAM-${quality}`
    }
    
    const parts = [quality]
    
    if (classification.source) {
      parts.push(`(${classification.source})`)
    }
    
    if (classification.codec) {
      parts.push(`(${classification.codec})`)
    }
    
    if (classification.audioChannels) {
      parts.push(`(${classification.audioChannels})`)
    }
    
    if (classification.bitDepth) {
      parts.push(`(${classification.bitDepth})`)
    }

    return parts.join(' ')
  }
}

// Base provider class
export abstract class BaseStreamProvider {
  protected client = HttpClient.getInstance()
  
  abstract readonly name: string
  abstract readonly baseUrl: string
  abstract readonly priority: number
  abstract readonly supportsMovies: boolean
  abstract readonly supportsTVShows: boolean

  abstract searchMovies(request: StreamSearchRequest): Promise<StreamSource[]>
  abstract searchTVEpisodes(request: StreamSearchRequest): Promise<StreamSource[]>

  async search(request: StreamSearchRequest): Promise<StreamSource[]> {
    try {
      if (request.type === StreamType.MOVIE) {
        return await this.searchMovies(request)
      } else if (request.type === StreamType.TV_EPISODE) {
        return await this.searchTVEpisodes(request)
      }
      return []
    } catch (error) {
      console.warn(`Provider ${this.name} search failed:`, error)
      return []
    }
  }

  protected createStreamSource(
    name: string,
    url: string,
    request: StreamSearchRequest,
    options: Partial<StreamSource> = {}
  ): StreamSource {
    const classification = QualityClassifier.classify(name, url)
    
    return {
      id: `${this.name.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      url,
      quality: QualityClassifier.formatQuality(classification),
      type: request.type,
      provider: this.name,
      isWorking: true,
      isHLS: url.includes('.m3u8') || url.includes('hls'),
      isCam: classification.isCam,
      isHD: classification.isHD,
      isDirectLink: !url.includes('.m3u8') && !url.includes('hls'),
      isTorrent: url.startsWith('magnet:'),
      addedAt: new Date(),
      priority: this.priority,
      ...options
    }
  }
}

// FMovies Provider Implementation
export class FMoviesProvider extends BaseStreamProvider {
  readonly name = 'FMovies'
  readonly baseUrl = 'https://fmovies.to'
  readonly priority = 9
  readonly supportsMovies = true
  readonly supportsTVShows = true

  async searchMovies(request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      // Search for the movie
      const searchTerm = TitleHelper.formatForSearch(request.title, request.year?.toString())
      const searchUrl = `${this.baseUrl}/search?keyword=${encodeURIComponent(searchTerm)}`
      
      const searchResponse = await this.client.get(searchUrl, {
        'Referer': this.baseUrl
      })

      // Extract search results (mock implementation for demo)
      const movieUrls = this.extractMovieUrls(searchResponse, request)
      
      for (const movieUrl of movieUrls) {
        const movieSources = await this.extractMovieSources(movieUrl, request)
        sources.push(...movieSources)
      }
      
    } catch (error) {
      console.warn(`FMovies movie search failed:`, error)
    }

    return sources
  }

  async searchTVEpisodes(request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      // Search for the TV show
      const searchTerm = TitleHelper.formatForSearch(request.title)
      const searchUrl = `${this.baseUrl}/search?keyword=${encodeURIComponent(searchTerm)}`
      
      const searchResponse = await this.client.get(searchUrl, {
        'Referer': this.baseUrl
      })

      // Find the show and navigate to episode
      const showUrls = this.extractTVShowUrls(searchResponse, request)
      
      for (const showUrl of showUrls) {
        const episodeSources = await this.extractEpisodeSources(showUrl, request)
        sources.push(...episodeSources)
      }
      
    } catch (error) {
      console.warn(`FMovies TV search failed:`, error)
    }

    return sources
  }

  private extractMovieUrls(content: string, request: StreamSearchRequest): string[] {
    // Mock implementation - in real app, parse HTML to find movie links
    return [
      `${this.baseUrl}/movie/${TitleHelper.formatForUrl(request.title)}-${request.year}`,
      `${this.baseUrl}/watch/${TitleHelper.formatForUrl(request.title)}-${request.year}`
    ]
  }

  private extractTVShowUrls(content: string, request: StreamSearchRequest): string[] {
    // Mock implementation - in real app, parse HTML to find show links
    return [
      `${this.baseUrl}/tv/${TitleHelper.formatForUrl(request.title)}`,
      `${this.baseUrl}/series/${TitleHelper.formatForUrl(request.title)}`
    ]
  }

  private async extractMovieSources(movieUrl: string, request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      const moviePage = await this.client.get(movieUrl, {
        'Referer': this.baseUrl
      })

      // Mock stream sources based on typical patterns
      const mockStreams = [
        {
          name: `${request.title} (${request.year}) 1080p WEB-DL x264`,
          url: `https://stream.fmovies.to/hls/${Date.now()}/1080p.m3u8`,
          isHLS: true
        },
        {
          name: `${request.title} (${request.year}) 720p BluRay x265`,
          url: `https://cdn.fmovies.to/movies/${Date.now()}/720p.mp4`,
          isHLS: false
        }
      ]

      for (const stream of mockStreams) {
        sources.push(this.createStreamSource(stream.name, stream.url, request, {
          isHLS: stream.isHLS
        }))
      }

    } catch (error) {
      console.warn(`Failed to extract movie sources from ${movieUrl}:`, error)
    }

    return sources
  }

  private async extractEpisodeSources(showUrl: string, request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      // Navigate to specific season/episode
      const episodeUrl = `${showUrl}/season-${request.seasonNumber}/episode-${request.episodeNumber}`
      
      const episodePage = await this.client.get(episodeUrl, {
        'Referer': showUrl
      })

      // Mock episode sources
      const mockStreams = [
        {
          name: `${request.title} S${request.seasonNumber?.toString().padStart(2, '0')}E${request.episodeNumber?.toString().padStart(2, '0')} 1080p WEB-DL`,
          url: `https://stream.fmovies.to/hls/${Date.now()}/episode.m3u8`,
          isHLS: true
        }
      ]

      for (const stream of mockStreams) {
        sources.push(this.createStreamSource(stream.name, stream.url, request, {
          isHLS: stream.isHLS
        }))
      }

    } catch (error) {
      console.warn(`Failed to extract episode sources from ${showUrl}:`, error)
    }

    return sources
  }
}

// M4UFree Provider Implementation
export class M4UFreeProvider extends BaseStreamProvider {
  readonly name = 'M4UFree'
  readonly baseUrl = 'https://ww1.m4ufree.tv'
  readonly priority = 8
  readonly supportsMovies = true
  readonly supportsTVShows = true

  async searchMovies(request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      const searchTerm = TitleHelper.formatForUrl(`${request.title} ${request.year}`, '-')
      const searchUrl = `${this.baseUrl}/search/${searchTerm}.html`
      
      const searchResponse = await this.client.get(searchUrl)
      
      // Mock M4UFree sources
      const mockStreams = [
        {
          name: `${request.title} ${request.year} 720p HDTV x264`,
          url: `https://cdn.m4ufree.tv/movies/${Date.now()}/720p.mp4`
        }
      ]

      for (const stream of mockStreams) {
        sources.push(this.createStreamSource(stream.name, stream.url, request))
      }

    } catch (error) {
      console.warn(`M4UFree movie search failed:`, error)
    }

    return sources
  }

  async searchTVEpisodes(request: StreamSearchRequest): Promise<StreamSource[]> {
    const sources: StreamSource[] = []
    
    try {
      const episodeTerm = `S${request.seasonNumber?.toString().padStart(2, '0')}E${request.episodeNumber?.toString().padStart(2, '0')}`
      const searchTerm = TitleHelper.formatForUrl(`${request.title} ${episodeTerm}`, '-')
      const searchUrl = `${this.baseUrl}/search/${searchTerm}.html`
      
      const searchResponse = await this.client.get(searchUrl)
      
      // Mock TV sources
      const mockStreams = [
        {
          name: `${request.title} ${episodeTerm} 720p HDTV x264`,
          url: `https://cdn.m4ufree.tv/episodes/${Date.now()}/720p.mp4`
        }
      ]

      for (const stream of mockStreams) {
        sources.push(this.createStreamSource(stream.name, stream.url, request))
      }

    } catch (error) {
      console.warn(`M4UFree TV search failed:`, error)
    }

    return sources
  }
}

// Stream Provider Manager
export class StreamProviderManager {
  private providers: BaseStreamProvider[] = [
    new FMoviesProvider(),
    new M4UFreeProvider(),
    // Add more providers here...
  ]

  async searchAllProviders(request: StreamSearchRequest): Promise<StreamSource[]> {
    const allSources: StreamSource[] = []
    const searchPromises: Promise<StreamSource[]>[] = []

    // Filter providers based on content type support
    const compatibleProviders = this.providers.filter(provider => {
      return request.type === StreamType.MOVIE ? provider.supportsMovies : provider.supportsTVShows
    })

    // Search all compatible providers in parallel
    for (const provider of compatibleProviders) {
      searchPromises.push(
        provider.search(request).catch(error => {
          console.warn(`Provider ${provider.name} failed:`, error)
          return []
        })
      )
    }

    // Wait for all searches to complete
    const results = await Promise.all(searchPromises)
    
    // Combine and sort results
    for (const sources of results) {
      allSources.push(...sources)
    }

    // Apply filters
    let filteredSources = allSources

    if (request.excludeCam) {
      filteredSources = filteredSources.filter(source => !source.isCam)
    }

    if (request.hdOnly) {
      filteredSources = filteredSources.filter(source => source.isHD)
    }

    // Sort by priority and quality
    filteredSources.sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority
      if (a.isHD !== b.isHD) return a.isHD ? -1 : 1
      if (a.isCam !== b.isCam) return a.isCam ? 1 : -1
      return 0
    })

    return filteredSources
  }

  getProviderCount(): number {
    return this.providers.length
  }

  getActiveProviders(): string[] {
    return this.providers.map(p => p.name)
  }
}
