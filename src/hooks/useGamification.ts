import { useState, useEffect, useCallback } from 'react'
import {
  getUserGamificationStats,
  awardPoints,
  trackStreak,
  freezeStreak,
  spendCoins,
  type GamificationStats,
} from '../services/gamificationService'

export function useGamification(userId: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<GamificationStats | null>(null)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await getUserGamificationStats(userId)

      if (result.success && result.stats) {
        setStats(result.stats)
      } else {
        setError(result.error || 'Failed to fetch gamification stats')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  const awardPointsToUser = useCallback(
    async (action: string, points: number, metadata?: any) => {
      setLoading(true)
      setError(null)

      try {
        const result = await awardPoints(userId, action, points, metadata)

        if (result.success && result.userPoints) {
          // Optimistic update
          setStats((prev) => {
            if (!prev) return null
            return {
              ...prev,
              points: result.userPoints!.totalPoints,
              level: result.userPoints!.level,
              levelName: result.userPoints!.levelName,
              progress: result.userPoints!.progress,
              coins: prev.coins + result.userPoints!.coinsEarned,
            }
          })
        } else {
          setError(result.error || 'Failed to award points')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [userId]
  )

  const trackUserStreak = useCallback(
    async (activityMinutes: number = 0, questionsAttempted: number = 0) => {
      setLoading(true)
      setError(null)

      try {
        const result = await trackStreak(userId, activityMinutes, questionsAttempted)

        if (result.success) {
          setStats((prev) => {
            if (!prev) return null
            return {
              ...prev,
              streak: result.currentStreak || prev.streak,
              longestStreak: result.longestStreak || prev.longestStreak,
            }
          })
        } else {
          setError(result.error || 'Failed to track streak')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [userId]
  )

  const freezeUserStreak = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await freezeStreak(userId)

      if (result.success) {
        setStats((prev) => {
          if (!prev) return null
          return {
            ...prev,
            coins: result.balance || prev.coins,
          }
        })
      } else {
        setError(result.error || 'Failed to freeze streak')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  const spendUserCoins = useCallback(
    async (reason: string, amount: number) => {
      setLoading(true)
      setError(null)

      try {
        const result = await spendCoins(userId, reason, amount)

        if (result.success) {
          setStats((prev) => {
            if (!prev) return null
            return {
              ...prev,
              coins: result.balance || prev.coins,
            }
          })
        } else {
          setError(result.error || 'Failed to spend coins')
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [userId]
  )

  useEffect(() => {
    if (userId) {
      fetchStats()
    }
  }, [userId, fetchStats])

  return {
    loading,
    error,
    stats,
    fetchStats,
    awardPointsToUser,
    trackUserStreak,
    freezeUserStreak,
    spendUserCoins,
  }
}

