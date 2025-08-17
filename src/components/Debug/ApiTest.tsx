'use client'

import { useState } from 'react'
import { toast } from 'react-hot-toast'

export default function ApiTest() {
  const [isTestingStream, setIsTestingStream] = useState(false)
  const [testResults, setTestResults] = useState<string[]>([])

  const testStreamUrls = async () => {
    setIsTestingStream(true)
    setTestResults([])
    
    const testUrls = [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
      'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8'
    ]

    const results: string[] = []

    for (const url of testUrls) {
      try {
        const response = await fetch(url, { method: 'HEAD' })
        const status = response.ok ? '✅ OK' : `❌ ${response.status}`
        results.push(`${url}: ${status}`)
      } catch (error) {
        results.push(`${url}: ❌ Network Error`)
      }
    }

    setTestResults(results)
    setIsTestingStream(false)
    toast.success('Stream URL test completed')
  }

  const testStreamAPI = async () => {
    try {
      const response = await fetch('/api/streams/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tmdbId: '123',
          title: 'Test Movie',
          type: 'movie',
          year: 2024
        })
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`Stream API working: Found ${data.totalFound} sources`)
        console.log('Stream API response:', data)
      } else {
        toast.error('Stream API failed')
      }
    } catch (error) {
      toast.error('Stream API error')
      console.error('Stream API error:', error)
    }
  }

  return (
    <div className="bg-dark-200 rounded-lg p-6 border border-dark-300">
      <h3 className="text-lg font-semibold text-white mb-4">API & Stream Tests</h3>
      
      <div className="space-y-4">
        <div className="flex space-x-3">
          <button
            onClick={testStreamUrls}
            disabled={isTestingStream}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-dark-500 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {isTestingStream ? 'Testing...' : 'Test Stream URLs'}
          </button>
          
          <button
            onClick={testStreamAPI}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Test Stream API
          </button>
        </div>

        {testResults.length > 0 && (
          <div className="bg-dark-300 rounded p-4">
            <h4 className="text-white font-medium mb-2">Test Results:</h4>
            <div className="space-y-1">
              {testResults.map((result, index) => (
                <div key={index} className="text-sm font-mono text-dark-100">
                  {result}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-sm text-dark-400">
          <p className="mb-2">This component tests:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Stream URL accessibility</li>
            <li>Stream search API functionality</li>
            <li>Video source generation</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
