'use client'

import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeftIcon, 
  PlayIcon
} from '@heroicons/react/24/outline'

export default function WatchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const videoRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get video data from URL params
  const videoUrl = searchParams.get('url')
  const videoTitle = searchParams.get('title') || 'Unknown Title'
  const videoType = searchParams.get('type') || 'video/mp4'
  const isHLS = searchParams.get('hls') === 'true'

  useEffect(() => {
    if (!videoUrl) {
      setError('No video URL provided')
      setIsLoading(false)
      return
    }

    let isMounted = true
    let player: any = null

    // Initialize Video.js player
    const initializePlayer = async () => {
      try {
        // Only proceed if component is still mounted
        if (!isMounted) return

        // Dynamic import of video.js
        const videojs = (await import('video.js')).default
        
        // Import CSS
        await import('video.js/dist/video-js.css')

        // Video.js 8 has built-in HLS support through VHS
        // No need to import additional HLS plugins

        // Check if still mounted after async operations
        if (!isMounted) return

        const videoElement = document.createElement('video')
        videoElement.className = 'video-js vjs-default-skin'
        videoElement.controls = true
        videoElement.preload = 'auto'
        videoElement.width = 1920
        videoElement.height = 1080
        videoElement.setAttribute('data-setup', '{}')

        if (videoRef.current && isMounted) {
          videoRef.current.appendChild(videoElement)
        } else {
          return
        }

        // Initialize player with error handling
        const playerOptions = {
          controls: true,
          fluid: true,
          responsive: true,
          playbackRates: [0.5, 1, 1.25, 1.5, 2],
          sources: [{
            src: videoUrl,
            type: isHLS ? 'application/x-mpegURL' : videoType
          }]
        }

        // Add HLS-specific options for Video.js 8
        if (isHLS) {
          playerOptions.html5 = {
            vhs: {
              overrideNative: false // Let browser handle HLS natively if possible
            }
          }
        }

        player = videojs(videoElement, playerOptions)

        // Store player reference
        playerRef.current = player

        // Set up cleanup function
        cleanupRef.current = () => {
          if (player && !player.isDisposed()) {
            try {
              player.dispose()
            } catch (disposeError) {
              console.warn('Error disposing player:', disposeError)
            }
          }
          player = null
          playerRef.current = null
        }

        // Player event handlers
        player.ready(() => {
          if (!isMounted) return
          console.log('Player is ready')
          console.log('Video URL:', videoUrl)
          console.log('Video type:', isHLS ? 'application/x-mpegURL' : videoType)
          setIsPlayerReady(true)
          setIsLoading(false)
        })

        player.on('error', (error: any) => {
          if (!isMounted) return
          console.error('Video player error:', error)
          console.error('Error details:', {
            url: videoUrl,
            type: isHLS ? 'application/x-mpegURL' : videoType,
            isHLS,
            playerError: player.error()
          })

          // Get more specific error information
          const playerError = player.error()
          let errorMessage = 'Failed to load video.'

          if (playerError) {
            switch (playerError.code) {
              case 1:
                errorMessage = 'Video loading was aborted.'
                break
              case 2:
                errorMessage = 'Network error occurred while loading video.'
                break
              case 3:
                errorMessage = 'Video decoding error.'
                break
              case 4:
                errorMessage = 'Video format not supported or stream unavailable.'
                break
              default:
                errorMessage = `Video error (code: ${playerError.code})`
            }
          }

          setError(errorMessage)
          setIsLoading(false)
        })

        player.on('loadstart', () => {
          if (!isMounted) return
          console.log('Loading started')
          setIsLoading(true)
        })

        player.on('loadeddata', () => {
          if (!isMounted) return
          console.log('Video data loaded')
          setIsLoading(false)
        })

        player.on('play', () => {
          if (!isMounted) return
          console.log('Video started playing')
        })

        player.on('pause', () => {
          if (!isMounted) return
          console.log('Video paused')
        })

        player.on('ended', () => {
          if (!isMounted) return
          console.log('Video ended')
        })

        // Add custom styling
        player.addClass('custom-video-player')
        
      } catch (error) {
        if (!isMounted) return
        console.error('Failed to initialize player:', error)
        setError('Failed to initialize video player')
        setIsLoading(false)
      }
    }

    // Start initialization
    initializePlayer()

    // Cleanup function
    return () => {
      isMounted = false
      
      // Clean up player
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }
      
      // Reset state
      setIsPlayerReady(false)
      setIsLoading(true)
      setError(null)
    }
  }, [videoUrl, videoType, isHLS])

  const handleGoBack = () => {
    // Clean up before navigation
    if (cleanupRef.current) {
      cleanupRef.current()
    }
    router.back()
  }

  const handleFullscreen = () => {
    if (playerRef.current && !playerRef.current.isDisposed()) {
      try {
        if (playerRef.current.isFullscreen()) {
          playerRef.current.exitFullscreen()
        } else {
          playerRef.current.requestFullscreen()
        }
      } catch (fullscreenError) {
        console.warn('Fullscreen error:', fullscreenError)
      }
    }
  }

  if (!videoUrl) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">No Video Selected</h1>
          <p className="text-gray-400 mb-6">Please select a video to watch.</p>
          <button
            onClick={handleGoBack}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent">
        <button
          onClick={handleGoBack}
          className="flex items-center space-x-2 text-white hover:text-primary-400 transition-colors"
        >
          <ArrowLeftIcon className="w-6 h-6" />
          <span className="font-medium">Back</span>
        </button>
        
        <h1 className="text-white text-lg font-semibold text-center flex-1 mx-4 truncate">
          {videoTitle}
        </h1>
        
        <div className="w-20" /> {/* Spacer for centering */}
      </div>

      {/* Video Player Container */}
      <div className="relative">
        {/* Loading Overlay */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/50"
          >
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
              <p className="text-white">Loading video...</p>
              <p className="text-gray-400 text-sm mt-2">Initializing player...</p>
            </div>
          </motion.div>
        )}

        {/* Error Overlay */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/80"
          >
            <div className="text-center max-w-md mx-4">
              <div className="bg-red-600 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <PlayIcon className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Playback Error</h2>
              <p className="text-gray-300 mb-6">{error}</p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setError(null)
                    setIsLoading(true)
                    // Retry loading
                    if (videoRef.current) {
                      window.location.reload()
                    }
                  }}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors mr-3"
                >
                  Retry
                </button>
                <button
                  onClick={handleGoBack}
                  className="bg-dark-600 hover:bg-dark-700 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Go Back
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Video Player */}
        <div className="relative w-full h-screen">
          <div 
            ref={videoRef} 
            className="w-full h-full"
            style={{ backgroundColor: '#000' }}
          />
        </div>
      </div>

      {/* Custom Video.js Styles */}
      <style jsx global>{`
        .custom-video-player {
          width: 100% !important;
          height: 100% !important;
        }
        
        .video-js {
          width: 100% !important;
          height: 100% !important;
          background-color: #000 !important;
        }
        
        .video-js .vjs-big-play-button {
          border: none !important;
          border-radius: 50% !important;
          background: rgba(0, 0, 0, 0.7) !important;
          color: #fff !important;
          width: 80px !important;
          height: 80px !important;
          line-height: 80px !important;
          margin-left: -40px !important;
          margin-top: -40px !important;
          font-size: 2.5rem !important;
        }
        
        .video-js .vjs-big-play-button:hover,
        .video-js .vjs-big-play-button:focus {
          background: rgba(14, 165, 233, 0.9) !important;
        }
        
        .video-js .vjs-control-bar {
          background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.7) 100%) !important;
          padding: 0 16px !important;
          height: 60px !important;
        }
        
        .video-js .vjs-progress-control {
          height: 6px !important;
          top: -3px !important;
        }
        
        .video-js .vjs-progress-holder {
          height: 6px !important;
          background: rgba(255, 255, 255, 0.3) !important;
        }
        
        .video-js .vjs-play-progress {
          background: #0ea5e9 !important;
        }
        
        .video-js .vjs-load-progress {
          background: rgba(255, 255, 255, 0.5) !important;
        }
        
        .video-js .vjs-button > .vjs-icon-placeholder:before,
        .video-js .vjs-time-control {
          color: #fff !important;
        }
        
        .video-js .vjs-slider {
          background: rgba(255, 255, 255, 0.3) !important;
        }
        
        .video-js .vjs-volume-level,
        .video-js .vjs-play-progress,
        .video-js .vjs-slider-bar {
          background: #0ea5e9 !important;
        }
        
        .video-js .vjs-menu {
          background: rgba(0, 0, 0, 0.9) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
        
        .video-js .vjs-menu-content {
          background: transparent !important;
        }
        
        .video-js .vjs-menu li {
          color: #fff !important;
          padding: 8px 16px !important;
        }
        
        .video-js .vjs-menu li:hover,
        .video-js .vjs-menu li:focus {
          background: rgba(14, 165, 233, 0.3) !important;
        }
        
        .video-js .vjs-menu li.vjs-selected {
          background: rgba(14, 165, 233, 0.5) !important;
        }
        
        .vjs-error .vjs-error-display {
          display: none !important;
        }
      `}</style>
    </div>
  )
}
