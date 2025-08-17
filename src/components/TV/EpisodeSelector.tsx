'use client'

import { useState, useEffect } from 'react'
import { useQuery } from 'react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  PlayIcon, 
  ChevronDownIcon, 
  ChevronUpIcon,
  CalendarIcon,
  ClockIcon,
  StarIcon 
} from '@heroicons/react/24/outline'
import tmdbService from '@/api/tmdb'
import { Episode, Season, TVShowDetails } from '@/types/movie'
import LoadingSpinner from '@/components/UI/LoadingSpinner'

interface EpisodeSelectorProps {
  tvShow: TVShowDetails
  onEpisodeSelect: (episode: Episode, season: Season) => void
  selectedEpisode?: { seasonNumber: number; episodeNumber: number } | null
}

export default function EpisodeSelector({ tvShow, onEpisodeSelect, selectedEpisode }: EpisodeSelectorProps) {
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(1)
  const [expandedSeasons, setExpandedSeasons] = useState<Set<number>>(new Set([1]))

  // Get season details when selected
  const { data: seasonData, isLoading: isSeasonLoading } = useQuery(
    ['season', tvShow.id, selectedSeasonNumber],
    () => tmdbService.getSeasonDetails(tvShow.id, selectedSeasonNumber),
    {
      enabled: !!selectedSeasonNumber,
      staleTime: 5 * 60 * 1000,
    }
  )

  // Set initial selected season based on available seasons
  useEffect(() => {
    if (tvShow.seasons && tvShow.seasons.length > 0) {
      // Find first regular season (not season 0 which is usually specials)
      const firstRegularSeason = tvShow.seasons.find(s => s.season_number > 0)
      if (firstRegularSeason) {
        setSelectedSeasonNumber(firstRegularSeason.season_number)
        setExpandedSeasons(new Set([firstRegularSeason.season_number]))
      }
    }
  }, [tvShow.seasons])

  const handleSeasonToggle = (seasonNumber: number) => {
    const newExpanded = new Set(expandedSeasons)
    if (newExpanded.has(seasonNumber)) {
      newExpanded.delete(seasonNumber)
    } else {
      newExpanded.add(seasonNumber)
      setSelectedSeasonNumber(seasonNumber)
    }
    setExpandedSeasons(newExpanded)
  }

  const handleEpisodeClick = (episode: Episode) => {
    if (seasonData) {
      onEpisodeSelect(episode, seasonData)
    }
  }

  const formatAirDate = (airDate?: string) => {
    if (!airDate) return 'TBA'
    return new Date(airDate).toLocaleDateString()
  }

  const formatRuntime = (runtime?: number) => {
    if (!runtime) return ''
    return `${runtime}m`
  }

  if (!tvShow.seasons || tvShow.seasons.length === 0) {
    return (
      <div className="bg-dark-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">Episodes</h3>
        <p className="text-dark-400">No season information available for this show.</p>
      </div>
    )
  }

  return (
    <div className="bg-dark-200 rounded-lg p-6">
      <h3 className="text-xl font-bold text-white mb-6">Episodes</h3>
      
      {/* Season List */}
      <div className="space-y-4">
        {tvShow.seasons
          .filter(season => season.season_number >= 0) // Include season 0 (specials)
          .sort((a, b) => a.season_number - b.season_number)
          .map((season) => (
            <div key={season.id} className="border border-dark-300 rounded-lg overflow-hidden">
              {/* Season Header */}
              <button
                onClick={() => handleSeasonToggle(season.season_number)}
                className="w-full flex items-center justify-between p-4 bg-dark-300 hover:bg-dark-400 transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <h4 className="text-lg font-semibold text-white">
                    {season.season_number === 0 ? 'Specials' : `Season ${season.season_number}`}
                  </h4>
                  <span className="text-dark-400 text-sm">
                    {season.episode_count} episode{season.episode_count !== 1 ? 's' : ''}
                  </span>
                  {season.air_date && (
                    <span className="text-dark-500 text-sm">
                      ({new Date(season.air_date).getFullYear()})
                    </span>
                  )}
                </div>
                
                {expandedSeasons.has(season.season_number) ? (
                  <ChevronUpIcon className="w-5 h-5 text-dark-400" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5 text-dark-400" />
                )}
              </button>

              {/* Episodes List */}
              <AnimatePresence>
                {expandedSeasons.has(season.season_number) && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 bg-dark-200">
                      {isSeasonLoading && selectedSeasonNumber === season.season_number ? (
                        <div className="flex justify-center py-8">
                          <LoadingSpinner />
                        </div>
                      ) : seasonData && selectedSeasonNumber === season.season_number ? (
                        <div className="grid gap-3">
                          {seasonData.episodes?.map((episode) => (
                            <motion.div
                              key={episode.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3 }}
                              className={`
                                relative group cursor-pointer bg-dark-300 hover:bg-dark-400 
                                rounded-lg p-4 transition-all duration-200
                                ${selectedEpisode?.seasonNumber === season.season_number && 
                                  selectedEpisode?.episodeNumber === episode.episode_number 
                                  ? 'ring-2 ring-primary-500 bg-primary-900/20' 
                                  : ''
                                }
                              `}
                              onClick={() => handleEpisodeClick(episode)}
                            >
                              <div className="flex items-start space-x-4">
                                {/* Episode Thumbnail */}
                                <div className="relative w-24 h-14 bg-dark-400 rounded overflow-hidden flex-shrink-0">
                                  {episode.still_path ? (
                                    <img
                                      src={tmdbService.getImageUrl(episode.still_path, 'w300')}
                                      alt={episode.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <PlayIcon className="w-6 h-6 text-dark-500" />
                                    </div>
                                  )}
                                  
                                  {/* Play Button Overlay */}
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                    <PlayIcon className="w-6 h-6 text-white" />
                                  </div>
                                </div>

                                {/* Episode Info */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between mb-2">
                                    <h5 className="text-white font-semibold group-hover:text-primary-400 transition-colors duration-200">
                                      {episode.episode_number}. {episode.name}
                                    </h5>
                                    
                                    <div className="flex items-center space-x-3 text-dark-400 text-sm flex-shrink-0 ml-4">
                                      {episode.air_date && (
                                        <div className="flex items-center space-x-1">
                                          <CalendarIcon className="w-4 h-4" />
                                          <span>{formatAirDate(episode.air_date)}</span>
                                        </div>
                                      )}
                                      
                                      {episode.runtime && (
                                        <div className="flex items-center space-x-1">
                                          <ClockIcon className="w-4 h-4" />
                                          <span>{formatRuntime(episode.runtime)}</span>
                                        </div>
                                      )}
                                      
                                      {episode.vote_average && episode.vote_average > 0 && (
                                        <div className="flex items-center space-x-1">
                                          <StarIcon className="w-4 h-4 text-yellow-400" />
                                          <span>{episode.vote_average.toFixed(1)}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {episode.overview && (
                                    <p className="text-dark-300 text-sm line-clamp-2 leading-relaxed">
                                      {episode.overview}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-dark-400">
                            Click to load episodes for {season.season_number === 0 ? 'Specials' : `Season ${season.season_number}`}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
      </div>
    </div>
  )
}
