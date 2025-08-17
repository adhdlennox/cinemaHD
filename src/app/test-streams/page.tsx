'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  PlayIcon, 
  LinkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import LoadingSpinner from '@/components/UI/LoadingSpinner'
import ApiTest from '@/components/Debug/ApiTest'
import { toast } from 'react-hot-toast'

interface TestStream {
  name: string
  url: string
  type: string
  quality: string
  description: string
}

interface TestStreamsResponse {
  success: boolean
  streams: {
    mp4: TestStream[]
    hls: TestStream[]
  }
  usage: {
    examples: string[]
  }
}

export default function TestStreamsPage() {
  const router = useRouter()
  const [testStreams, setTestStreams] = useState<TestStreamsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTestStreams()
  }, [])

  const fetchTestStreams = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/test-streams')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setTestStreams(data)
    } catch (error) {
      console.error('Failed to fetch test streams:', error)
      setError('Failed to load test streams')
      toast.error('Failed to load test streams')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePlayStream = (stream: TestStream) => {
    const isHLS = stream.type === 'application/x-mpegURL'
    const url = `/watch?url=${encodeURIComponent(stream.url)}&title=${encodeURIComponent(stream.name)}&type=${encodeURIComponent(stream.type)}&hls=${isHLS}`
    router.push(url)
  }

  const handleCopyUrl = (stream: TestStream) => {
    navigator.clipboard.writeText(stream.url).then(() => {
      toast.success('Stream URL copied to clipboard')
    }).catch(() => {
      toast.error('Failed to copy URL')
    })
  }

  const renderStreamCard = (stream: TestStream, index: number) => (
    <motion.div
      key={stream.name}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-dark-200 rounded-lg p-6 border border-dark-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">{stream.name}</h3>
          <p className="text-dark-400 text-sm mb-2">{stream.description}</p>
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-blue-400 font-medium">{stream.quality}</span>
            <span className="text-green-400">{stream.type}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <CheckCircleIcon className="w-5 h-5 text-green-400" />
        </div>
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={() => handlePlayStream(stream)}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <PlayIcon className="w-4 h-4" />
          <span>Play</span>
        </button>
        
        <button
          onClick={() => handleCopyUrl(stream)}
          className="flex items-center space-x-2 bg-dark-400 hover:bg-dark-500 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <LinkIcon className="w-4 h-4" />
          <span>Copy URL</span>
        </button>
      </div>
    </motion.div>
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-100 flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-100 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Error</h1>
          <p className="text-dark-400 mb-6">{error}</p>
          <button
            onClick={fetchTestStreams}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Test Streams</h1>
          <p className="text-dark-400 mb-6">
            Use these test streams to verify Video.js player functionality. These are known working video URLs.
          </p>
          
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h2 className="text-blue-400 font-semibold mb-2">Debug Information</h2>
            <p className="text-dark-300 text-sm">
              These streams should work with Video.js. If they don't, there may be an issue with the player configuration.
            </p>
          </div>
        </div>

        {testStreams && (
          <>
            {/* MP4 Streams */}
            <section className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">MP4 Streams</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {testStreams.streams.mp4.map((stream, index) => renderStreamCard(stream, index))}
              </div>
            </section>

            {/* HLS Streams */}
            <section className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">HLS Streams</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {testStreams.streams.hls.map((stream, index) => renderStreamCard(stream, index))}
              </div>
            </section>

            {/* Debug Section */}
            <section className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">Debug Tests</h2>
              <ApiTest />
            </section>

            {/* Usage Examples */}
            <section>
              <h2 className="text-xl font-semibold text-white mb-4">URL Examples</h2>
              <div className="bg-dark-200 rounded-lg p-6 border border-dark-300">
                <p className="text-dark-400 mb-4">Example watch URLs:</p>
                <div className="space-y-2">
                  {testStreams.usage.examples.map((example, index) => (
                    <div key={index} className="bg-dark-300 rounded p-3 font-mono text-sm text-green-400 break-all">
                      {example}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
