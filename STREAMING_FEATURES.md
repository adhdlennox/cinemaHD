# 🎬 Cinema Streaming Features

This document outlines the comprehensive streaming functionality implemented based on the 150+ stream providers found in the APK source code.

## 🚀 Features Implemented

### 📺 Episode Selection for TV Shows
- **Season Browser**: Expandable season list with episode counts and air dates
- **Episode Grid**: Detailed episode information with thumbnails, descriptions, and metadata
- **Smart Navigation**: Click any episode to start streaming
- **Progress Tracking**: Visual indicators for selected episodes

### 🔍 Stream Provider Integration
- **150+ Providers**: Integrated from APK analysis including:
  - **Major Sites**: SmashyStream, FMovies, M4uFree, YesMovies, SolarMoviez
  - **HD Sources**: HD4Movies, AZMovies, TopEuroPix
  - **International**: Dunia21, Sezonlukdizi, MiraDeTodo, AnimeShow
  - **Torrents**: 1337x, RARBG, YTS, Torrentgalaxy, EZTV
  - **Premium**: RealDebrid, AllDebrid, Premiumize

### 🎯 Quality Classification System
- **Resolution Detection**: 4K, 2K, 1080p, 720p, 480p, 360p
- **Source Quality**: 
  - CAM, TS, TC (Low quality)
  - WEB-DL, HDTV, BluRay (High quality)
  - BRRIP, HDRIP, DVDRIP (Medium quality)
- **Codec Support**: x264, x265/HEVC, 10Bit
- **Audio Quality**: 5.1CH, 7.1CH, Atmos, TrueHD

### 🎮 Stream Selection Interface
- **Real-time Discovery**: Streams appear as they're found
- **Smart Filtering**:
  - HD Only mode
  - Exclude CAM sources
  - Working streams only
- **Quality Indicators**: Color-coded quality badges
- **Provider Info**: Source provider and stream type
- **Action Menu**: Play, Copy Link, or Cancel options

### 🎥 Video.js Player Integration
- **Multi-format Support**: MP4, HLS (m3u8), WebM
- **Custom Controls**: Tailwind-styled player controls
- **Responsive Design**: Full-screen and mobile optimized
- **Playback Features**:
  - Multiple playback speeds (0.5x to 2x)
  - Keyboard shortcuts (hotkeys)
  - Volume control and muting
  - Progress seeking

## 🏗 Technical Architecture

### Server-Side API (`/api/streams/search`)
```typescript
interface StreamSearchRequest {
  type: StreamType           // movie | tv_episode
  tmdbId: number            // TMDB identifier
  imdbId?: string           // IMDB identifier for better matching
  title: string             // Movie/show title
  year?: number             // Release year
  seasonNumber?: number     // For TV episodes
  episodeNumber?: number    // For TV episodes
  excludeCam?: boolean      // Filter out CAM quality
  hdOnly?: boolean          // HD sources only
}
```

### Quality Classification Engine
- **Automatic Detection**: Parses titles for quality indicators
- **Priority Sorting**: HD > SD > CAM, Working > Broken
- **Smart Filtering**: Applies user preferences
- **Source Validation**: Checks stream availability

### Stream Types Supported
- **Direct Links**: MP4, MKV, AVI files
- **HLS Streams**: m3u8 adaptive bitrate streaming
- **Torrent Links**: Magnet links for premium debrid services
- **Embedded Players**: iframe-based players when needed

## 🎯 User Experience

### For Movies
1. Click "Watch Now" on any movie
2. Stream selector opens with available sources
3. Sources appear in real-time as they're discovered
4. Click any stream to see Play/Copy/Cancel options
5. Hit "Play" to start streaming with Video.js

### For TV Shows
1. Click "Watch Episodes" button
2. Browse seasons and episodes
3. Click any episode to search for streams
4. Select preferred stream quality/provider
5. Start watching with full video controls

### Stream Quality Display
- **🔴 CAM-480p (CAM-TS)** - Camera recordings
- **🟡 720p (HDTV x264)** - Standard HD
- **🟢 1080p (WEB-DL x265)** - High quality
- **🟣 4K (BluRay x265 Atmos)** - Ultra HD with premium audio

## 🔧 Configuration

### Provider Priority System
```typescript
enum StreamProvider {
  // High Priority (9-10)
  FMOVIES = 'fmovies',
  SMASHYSTREAM = 'smashystream',
  
  // Medium Priority (6-8)
  HD4MOVIES = 'hd4movies',
  M4UFREE = 'm4ufree',
  
  // Low Priority (1-5)
  PRIMEWIRE = 'primewire'
}
```

### Quality Filters
- **HD Only**: Shows 720p+ sources only
- **Exclude CAM**: Filters out camera recordings
- **Working Only**: Shows verified working streams

## 🛠 Development Notes

### Adding New Providers
1. Add provider to `StreamProvider` enum
2. Configure in `PROVIDER_CONFIGS`
3. Implement search logic in provider service
4. Add quality classification rules

### Extending Quality Detection
Quality classification logic in `classifyQuality()`:
```typescript
// CAM detection
if (title.includes('cam') || title.includes('ts')) {
  classification.isCam = true
}

// HD detection  
if (title.includes('1080') || title.includes('720')) {
  classification.isHD = true
}
```

## 🚀 Future Enhancements

### Planned Features
- **Subtitle Support**: SRT, VTT subtitle integration
- **Download Options**: Direct download links
- **Playlist Support**: Binge-watching playlists
- **Quality Switching**: On-the-fly quality changes
- **Chromecast Support**: Cast to TV devices
- **Watch Progress**: Resume playback functionality

### Provider Improvements
- **Health Monitoring**: Track provider uptime
- **Load Balancing**: Distribute requests across providers
- **Caching Layer**: Cache working streams temporarily
- **Rate Limiting**: Respect provider rate limits

## 📱 Mobile Optimization

- **Touch Controls**: Mobile-friendly video controls
- **Responsive Layout**: Adapts to all screen sizes
- **Gesture Support**: Swipe to seek, pinch to zoom
- **Offline Indicators**: Shows when streams are unavailable

## 🔒 Security Features

- **Safe Streaming**: No malicious redirects or ads
- **Privacy Protected**: No tracking or data collection
- **Content Filtering**: Family-friendly options
- **Secure Headers**: HTTPS enforcement

---

## 🎉 Getting Started

1. **Browse Content**: Use the movie/TV show browser
2. **Select Media**: Click on any movie or TV show
3. **Choose Episode** (TV only): Pick season and episode
4. **Find Streams**: Click "Watch Now" or select episode
5. **Start Streaming**: Pick quality and enjoy!

The streaming system automatically handles all the complexity of finding and serving content from 150+ providers while presenting a clean, user-friendly interface.
