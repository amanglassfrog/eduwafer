import { useState, useEffect, useCallback } from 'react'
import {
  createDiagnosticTest,
  submitDiagnosticTest,
  getAdaptiveQuestions,
  updateRevisionSchedule,
  getTopicsDueForRevision,
  generateStudyPlan,
  getUserStudyPlan,
  updateStudyPlanProgress,
  type DiagnosticResult,
  type StudyPlan,
  type TopicRevision,
} from '../services/adaptiveLearningService'

export function useDiagnosticTest() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [test, setTest] = useState<any>(null)
  const [masteryLevels, setMasteryLevels] = useState<any[]>([])
  const [weakAreas, setWeakAreas] = useState<string[]>([])

  const startTest = useCallback(async (userId: string, subjectId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await createDiagnosticTest(userId, subjectId)
      
      if (result.success) {
        setTest(result.test)
      } else {
        setError(result.error || 'Failed to create diagnostic test')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const submitTest = useCallback(async (userId: string, results: DiagnosticResult[]) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await submitDiagnosticTest(userId, results)
      
      if (result.success) {
        setMasteryLevels(result.masteryLevels || [])
        setWeakAreas(result.weakAreas || [])
      } else {
        setError(result.error || 'Failed to submit diagnostic test')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    test,
    masteryLevels,
    weakAreas,
    startTest,
    submitTest,
  }
}

export function useAdaptiveQuestions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any>(null)

  const fetchQuestions = useCallback(async (
    userId: string,
    subjectId: string,
    count: number = 10
  ) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await getAdaptiveQuestions(userId, subjectId, count)
      
      if (result.success) {
        setQuestions(result.questions || [])
        setRecommendations(result.recommendations)
      } else {
        setError(result.error || 'Failed to fetch adaptive questions')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    questions,
    recommendations,
    fetchQuestions,
  }
}

export function useSpacedRepetition() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dueTopics, setDueTopics] = useState<TopicRevision[]>([])

  const getDueTopics = useCallback(async (userId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await getTopicsDueForRevision(userId)
      
      if (result.success) {
        setDueTopics(result.topics || [])
      } else {
        setError(result.error || 'Failed to fetch topics due for revision')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const updateRevision = useCallback(async (
    userId: string,
    topicId: string,
    chapterId: string,
    subjectId: string,
    masteryLevel: number
  ) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await updateRevisionSchedule(
        userId,
        topicId,
        chapterId,
        subjectId,
        masteryLevel
      )
      
      if (!result.success) {
        setError(result.error || 'Failed to update revision schedule')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    dueTopics,
    getDueTopics,
    updateRevision,
  }
}

export function useStudyPlan() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null)

  const generatePlan = useCallback(async (
    userId: string,
    examDate: string,
    availableHoursPerDay: number,
    subjectId: string
  ) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await generateStudyPlan(
        userId,
        examDate,
        availableHoursPerDay,
        subjectId
      )
      
      if (result.success) {
        setStudyPlan(result.studyPlan)
      } else {
        setError(result.error || 'Failed to generate study plan')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchPlan = useCallback(async (userId: string) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await getUserStudyPlan(userId)
      
      if (result.success) {
        setStudyPlan(result.studyPlan)
      } else {
        setError(result.error || 'Failed to fetch study plan')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const updateProgress = useCallback(async (
    userId: string,
    progressPercentage: number
  ) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await updateStudyPlanProgress(userId, progressPercentage)
      
      if (result.success) {
        setStudyPlan(result.studyPlan)
      } else {
        setError(result.error || 'Failed to update progress')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Auto-fetch study plan if user is available
    const userId = localStorage.getItem('user')
      ? JSON.parse(localStorage.getItem('user')!)._id
      : null
    
    if (userId) {
      fetchPlan(userId)
    }
  }, [fetchPlan])

  return {
    loading,
    error,
    studyPlan,
    generatePlan,
    fetchPlan,
    updateProgress,
  }
}

