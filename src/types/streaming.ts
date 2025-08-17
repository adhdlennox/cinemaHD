export interface StreamSource {
  id: string
  name: string
  url: string
  quality: string
  type: StreamType
  provider: string
  isWorking: boolean
  size?: string
  headers?: Record<string, string>
  referer?: string
  seeders?: number
  leechers?: number
  isHLS?: boolean
  isTorrent?: boolean
  isDebrid?: boolean
  isCam?: boolean
  isHD?: boolean
  isDirectLink?: boolean
  addedAt: Date
  priority: number
}

export interface StreamQuality {
  resolution?: string // '720p', '1080p', '4K', etc.
  source?: string // 'CAM', 'TS', 'TC', 'HC', 'WEB-DL', 'HDTV', 'BluRay', 'BRRIP', 'HDRIP'
  codec?: string // 'x264', 'x265', 'HEVC'
  audio?: string // '5.1CH', '7.1CH', 'TrueHD', 'Atmos'
  bitDepth?: string // '10Bit'
}

export enum StreamType {
  MOVIE = 'movie',
  TV_EPISODE = 'tv_episode',
  TV_SEASON = 'tv_season'
}

export enum StreamProvider {
  // Major streaming sites
  SMASHYSTREAM = 'smashystream',
  M4UFREE = 'm4ufree',
  FMOVIES = 'fmovies',
  YESMOVIES = 'yesmovies',
  SOLARMOVIEZ = 'solarmoviez',
  VEXMOVIES = 'vexmovies',
  GOMOVIES = 'gomovies',
  PRIMEWIRE = 'primewire',
  PUBFILM = 'pubfilm',
  NOVAMOVIE = 'novamovie',
  CINEMA = 'cinema',
  ONEMOVIE = 'onemovie',
  TWOMOVIES = 'twomovies',
  WATCHMOVIEHD = 'watchmoviehd',
  WATCHSERIES = 'watchseries',
  WATCHEPISODES = 'watchepisodes',

  // HD movie sites
  HD2MOVIES = 'hd2movies',
  HD3MOVIES = 'hd3movies',
  HD4MOVIES = 'hd4movies',
  HD5MOVIES = 'hd5movies',
  HD7MOVIES = 'hd7movies',
  HDMEGA = 'hdmega',
  HDPOPCORNS = 'hdpopcorns',
  TOPEUROPIX = 'topeuropix',
  VIOOZE = 'viooze',
  AZMOVIES = 'azmovies',

  // International/Niche
  DUNIA21 = 'dunia21',
  BIOSKOPKEREN = 'bioskopkeren',
  SEZONLUKDIZI = 'sezonlukdizi',
  DIZIGOLD = 'dizigold',
  DIZILAB = 'dizilab',
  DIZIST = 'dizist',
  MIRADETODO = 'miradetodo',
  WAWANI = 'wawani',
  ANIMESHOW = 'animeshow',
  ANIMETOP = 'animetop',

  // Torrent providers
  KICKASSTORRENTS = 'kickasstorrents',
  T1337X = 't1337x',
  TTPB = 'ttpb',
  RARBG = 'rarbg',
  ZOOQLE = 'zooqle',
  MAGNETDL = 'magnetdl',
  YTS = 'yts',
  TORLOCK = 'torlock',
  TORRENTDOWNLOAD = 'torrentdownload',
  TORRENT4K = 'torrent4k',
  TORRENTGALAXY = 'torrentgalaxy',
  EZTV = 'eztv',

  // Release groups/DDL
  RELEASEBB = 'releasebb',
  SCNSRC = 'scnsrc',
  TWODDL = 'twoddl',
  DDLVALLEY = 'ddlvalley',
  WRZCRAFT = 'wrzcraft',
  CBB = 'cbb',
  ALLRELEASE = 'allrelease',
  CDNRELEASE = 'cdnrelease',

  // Resolvers/File hosts
  FEMBED = 'fembed',
  DOODPLAY = 'doodplay',
  STREAMTAPE = 'streamtape',
  MIXDROP = 'mixdrop',
  VIDPLAY = 'vidplay',
  UPTOBOX = 'uptobox',
  RAPIDGATOR = 'rapidgator',
  UPLOADED = 'uploaded',
  FILEFACTORY = 'filefactory',
  NITROFLARE = 'nitroflare',
  TURBOBIT = 'turbobit',
  MEDIAFIRE = 'mediafire',
  GOOGLEDRIVE = 'googledrive',
  VK = 'vk',
  OKRU = 'okru',
  DAILYMOTION = 'dailymotion',

  // Premium debrid services
  REALDEBRID = 'realdebrid',
  ALLDEBRID = 'alldebrid',
  PREMIUMIZE = 'premiumize'
}

export interface StreamSearchRequest {
  type: StreamType
  tmdbId: number
  imdbId?: string
  title: string
  year?: number
  seasonNumber?: number
  episodeNumber?: number
  preferredQuality?: string[]
  excludeCam?: boolean
  hdOnly?: boolean
  providers?: StreamProvider[]
}

export interface StreamSearchResponse {
  success: boolean
  sources: StreamSource[]
  totalFound: number
  searchTime: number
  message?: string
}

export interface StreamPlayback {
  id: string
  source: StreamSource
  startTime?: number
  subtitles?: SubtitleTrack[]
}

export interface SubtitleTrack {
  url: string
  language: string
  label: string
  isDefault?: boolean
}

export interface ProviderStats {
  provider: StreamProvider
  successRate: number
  averageResponseTime: number
  lastChecked: Date
  isActive: boolean
  priority: number
}

export interface QualityClassification {
  isCam: boolean
  isHD: boolean
  resolution?: string
  source?: string
  codec?: string
  audioChannels?: string
  bitDepth?: string
}

export interface ProviderConfig {
  name: string
  baseUrl: string
  isActive: boolean
  priority: number
  supportsMovies: boolean
  supportsTVShows: boolean
  supportsTorrents: boolean
  requiresAuth: boolean
  rateLimit: number
  timeout: number
  headers?: Record<string, string>
  searchParams?: Record<string, string>
}
