'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  XMarkIcon, 
  PlayIcon, 
  LinkIcon, 
  ClockIcon,
  ServerIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline'
import { StreamSource, StreamSearchRequest, StreamSearchResponse, StreamType } from '@/types/streaming'
import LoadingSpinner from '@/components/UI/LoadingSpinner'
import { toast } from 'react-hot-toast'

interface StreamSelectorProps {
  isOpen: boolean
  onClose: () => void
  searchRequest: StreamSearchRequest | null
  onStreamSelect: (source: StreamSource) => void
}

interface StreamAction {
  source: StreamSource
  action: 'play' | 'copy' | 'cancel'
}

export default function StreamSelector({ isOpen, onClose, searchRequest, onStreamSelect }: StreamSelectorProps) {
  const [sources, setSources] = useState<StreamSource[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTime, setSearchTime] = useState(0)
  const [selectedSource, setSelectedSource] = useState<StreamSource | null>(null)
  const [showStreamActions, setShowStreamActions] = useState(false)
  const [filters, setFilters] = useState({
    hdOnly: false,
    excludeCam: true,
    showWorkingOnly: true
  })

  // AbortController ref for cancelling requests
  const abortControllerRef = useRef<AbortController | null>(null)

  // Search for streams when modal opens
  useEffect(() => {
    if (isOpen && searchRequest) {
      searchStreams()
    }

    // Cleanup function to abort ongoing requests
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
        abortControllerRef.current = null
      }
    }
  }, [isOpen, searchRequest])

  // Cancel previous request when filters change
  useEffect(() => {
    if (isOpen && searchRequest && (sources.length > 0 || isLoading)) {
      searchStreams()
    }
  }, [filters])

  const searchStreams = async () => {
    if (!searchRequest) return

    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Create new AbortController for this request
    abortControllerRef.current = new AbortController()
    const { signal } = abortControllerRef.current

    setIsLoading(true)
    setSources([])
    setSearchTime(0)

    try {
      const response = await fetch('/api/streams/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...searchRequest,
          ...filters
        }),
        signal, // Add abort signal to request
      })

      // Check if request was aborted
      if (signal.aborted) {
        return
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: StreamSearchResponse = await response.json()
      
      // Check again if request was aborted before setting state
      if (signal.aborted) {
        return
      }
      
      if (data.success) {
        setSources(data.sources)
        setSearchTime(data.searchTime)
        toast.success(`Found ${data.totalFound} streams in ${data.searchTime}ms`)
      } else {
        toast.error(data.message || 'Failed to find streams')
      }
    } catch (error) {
      // Don't show error if request was aborted
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Stream search was cancelled')
        return
      }
      
      console.error('Stream search error:', error)
      toast.error('Failed to search streams')
    } finally {
      // Only update loading state if request wasn't aborted
      if (!signal.aborted) {
        setIsLoading(false)
      }
    }
  }

  const handleStreamClick = (source: StreamSource) => {
    setSelectedSource(source)
    setShowStreamActions(true)
  }

  const handleStreamAction = (action: 'play' | 'copy' | 'cancel') => {
    if (!selectedSource) return

    switch (action) {
      case 'play':
        onStreamSelect(selectedSource)
        setShowStreamActions(false)
        onClose()
        break
      
      case 'copy':
        navigator.clipboard.writeText(selectedSource.url).then(() => {
          toast.success('Stream URL copied to clipboard')
        }).catch(() => {
          toast.error('Failed to copy URL')
        })
        setShowStreamActions(false)
        break
      
      case 'cancel':
        setShowStreamActions(false)
        break
    }
    
    setSelectedSource(null)
  }

  const handleClose = () => {
    // Cancel any ongoing requests when closing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
    setSources([])
    setSelectedSource(null)
    setShowStreamActions(false)
    onClose()
  }

  const getQualityColor = (source: StreamSource) => {
    if (source.isCam) return 'text-red-400'
    if (source.quality.includes('4K')) return 'text-purple-400'
    if (source.quality.includes('1080p')) return 'text-green-400'
    if (source.quality.includes('720p')) return 'text-blue-400'
    return 'text-yellow-400'
  }

  const getProviderIcon = (source: StreamSource) => {
    if (source.isHLS) return '🎥'
    if (source.isTorrent) return '🧲'
    if (source.isDebrid) return '⭐'
    return '🔗'
  }

  const filteredSources = sources.filter(source => {
    if (filters.hdOnly && !source.isHD) return false
    if (filters.excludeCam && source.isCam) return false
    if (filters.showWorkingOnly && !source.isWorking) return false
    return true
  })

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          onClick={handleClose}
        />

        {/* Modal */}
        <div className="relative min-h-screen flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-dark-200 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-dark-300">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {searchRequest?.type === StreamType.TV_EPISODE 
                    ? `${searchRequest.title} S${searchRequest.seasonNumber?.toString().padStart(2, '0')}E${searchRequest.episodeNumber?.toString().padStart(2, '0')}`
                    : searchRequest?.title
                  }
                </h2>
                <p className="text-dark-400 mt-1">
                  {isLoading ? 'Searching streams...' : `Found ${filteredSources.length} streams ${searchTime > 0 ? `in ${searchTime}ms` : ''}`}
                </p>
              </div>
              
              <button
                onClick={handleClose}
                className="p-2 text-dark-400 hover:text-white transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Filters */}
            <div className="px-6 py-4 bg-dark-300 border-b border-dark-400">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <FunnelIcon className="w-5 h-5 text-dark-400" />
                  <span className="text-sm text-dark-400">Filters:</span>
                </div>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.hdOnly}
                    onChange={(e) => setFilters(prev => ({ ...prev, hdOnly: e.target.checked }))}
                    className="w-4 h-4 text-primary-600 bg-dark-400 border-dark-500 rounded"
                  />
                  <span className="text-sm text-white">HD Only</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.excludeCam}
                    onChange={(e) => setFilters(prev => ({ ...prev, excludeCam: e.target.checked }))}
                    className="w-4 h-4 text-primary-600 bg-dark-400 border-dark-500 rounded"
                  />
                  <span className="text-sm text-white">Exclude CAM</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.showWorkingOnly}
                    onChange={(e) => setFilters(prev => ({ ...prev, showWorkingOnly: e.target.checked }))}
                    className="w-4 h-4 text-primary-600 bg-dark-400 border-dark-500 rounded"
                  />
                  <span className="text-sm text-white">Working Only</span>
                </label>

                <button
                  onClick={searchStreams}
                  disabled={isLoading}
                  className="ml-auto flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-500 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  <MagnifyingGlassIcon className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 max-h-96 overflow-y-auto">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <LoadingSpinner size="large" />
                  <p className="text-dark-400 mt-4">Searching stream providers...</p>
                  <div className="text-xs text-dark-500 mt-2">
                    This may take a few moments as we check multiple sources
                  </div>
                </div>
              ) : filteredSources.length === 0 ? (
                <div className="text-center py-12">
                  <ExclamationTriangleIcon className="w-12 h-12 text-dark-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No streams found</h3>
                  <p className="text-dark-400">
                    Try adjusting your filters or check back later for new sources.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSources.map((source, index) => (
                    <motion.div
                      key={source.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="group bg-dark-300 hover:bg-dark-400 rounded-lg p-4 cursor-pointer transition-all duration-200 border border-transparent hover:border-primary-500/30"
                      onClick={() => handleStreamClick(source)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1 min-w-0">
                          {/* Provider Icon */}
                          <div className="flex-shrink-0 text-2xl">
                            {getProviderIcon(source)}
                          </div>
                          
                          {/* Stream Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-1">
                              <h4 className="text-white font-medium truncate">
                                {source.name}
                              </h4>
                              <span className={`text-sm font-semibold ${getQualityColor(source)}`}>
                                {source.quality}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-4 text-sm text-dark-400">
                              <div className="flex items-center space-x-1">
                                <ServerIcon className="w-4 h-4" />
                                <span>{source.provider}</span>
                              </div>
                              
                              {source.size && (
                                <span>{source.size}</span>
                              )}
                              
                              {source.isHLS && (
                                <span className="text-green-400">HLS</span>
                              )}
                              
                              {source.isTorrent && (
                                <span className="text-purple-400">Torrent</span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Status */}
                        <div className="flex-shrink-0 ml-4">
                          {source.isWorking ? (
                            <CheckCircleIcon className="w-5 h-5 text-green-400" />
                          ) : (
                            <ExclamationTriangleIcon className="w-5 h-5 text-red-400" />
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Stream Actions Modal */}
        <AnimatePresence>
          {showStreamActions && selectedSource && (
            <div className="fixed inset-0 z-60 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/50"
                onClick={() => handleStreamAction('cancel')}
              />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative bg-dark-200 rounded-lg p-6 m-4 min-w-80 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-semibold text-white mb-4">
                  {selectedSource.name}
                </h3>
                
                <div className="space-y-3">
                  <button
                    onClick={() => handleStreamAction('play')}
                    className="w-full flex items-center justify-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-lg transition-colors"
                  >
                    <PlayIcon className="w-5 h-5" />
                    <span>Play</span>
                  </button>
                  
                  <button
                    onClick={() => handleStreamAction('copy')}
                    className="w-full flex items-center justify-center space-x-2 bg-dark-400 hover:bg-dark-500 text-white px-4 py-3 rounded-lg transition-colors"
                  >
                    <LinkIcon className="w-5 h-5" />
                    <span>Copy Link</span>
                  </button>
                  
                  <button
                    onClick={() => handleStreamAction('cancel')}
                    className="w-full flex items-center justify-center space-x-2 bg-dark-500 hover:bg-dark-600 text-white px-4 py-3 rounded-lg transition-colors"
                  >
                    <XMarkIcon className="w-5 h-5" />
                    <span>Cancel</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  )
}
