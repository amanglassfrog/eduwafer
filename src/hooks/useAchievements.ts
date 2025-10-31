import { useState, useEffect, useCallback } from 'react'
import {
  getUserAchievements,
  checkAchievements,
  markAchievementNotified,
  type Achievement,
} from '../services/achievementService'

export function useAchievements(userId: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null)

  const fetchAchievements = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await getUserAchievements(userId)

      if (result.success && result.achievements) {
        setAchievements(result.achievements)
      } else {
        setError(result.error || 'Failed to fetch achievements')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  const checkForAchievements = useCallback(
    async (action: string, metadata?: any) => {
      try {
        const result = await checkAchievements(userId, action, metadata)

        if (result.success && result.newlyEarned && result.newlyEarned.length > 0) {
          const firstAchievement = result.newlyEarned[0]
          setNewAchievement(firstAchievement)
          
          // Refresh achievements list
          await fetchAchievements()
          
          return firstAchievement
        }
      } catch (err: any) {
        console.error('Error checking achievements:', err)
      }
    },
    [userId, fetchAchievements]
  )

  const dismissAchievement = useCallback(async () => {
    if (newAchievement) {
      await markAchievementNotified(userId, newAchievement._id)
      setNewAchievement(null)
    }
  }, [userId, newAchievement])

  useEffect(() => {
    if (userId) {
      fetchAchievements()
    }
  }, [userId, fetchAchievements])

  return {
    loading,
    error,
    achievements,
    newAchievement,
    fetchAchievements,
    checkForAchievements,
    dismissAchievement,
  }
}

