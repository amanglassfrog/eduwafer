import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import {
  FaBook,
  FaCalendar,
  FaScroll,
  FaRedo,
  FaTrophy,
  FaChartLine,
  FaComments,
  FaCog,
  FaSignOutAlt,
  FaUserCircle,
  FaBolt,
  FaPlay,
  FaRobot,
  FaCheckCircle,
  FaSpinner,
  FaTimes,
  FaFire,
  FaChevronRight,
} from 'react-icons/fa'
import ChatDock from '../components/ChatDock'
import ProfileSetup from '../components/ProfileSetup'
import MySubjects from '../components/MySubjects'
import StudyPlanViewer from '../components/StudyPlanViewer'
import MockTests from '../components/MockTests'
import RevisionMode from '../components/RevisionMode'
import AICoach from '../components/AICoach'
import LeaderboardRewards from '../components/LeaderboardRewards'
import ProgressReport from '../components/ProgressReport'
import { getUserStudyPlan } from '../services/adaptiveLearningService'

interface StudyTask {
  id: string
  time: string
  subject: string
  chapter: string
  duration: string
  type: 'study' | 'practice' | 'revision' | 'test'
  completed: boolean
}

interface QuickAccessCard {
  id: string
  title: string
  description: string
  icon: any
  color: string
  action: string
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState<any>(null)
  const [activeSection, setActiveSection] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [todayTasks, setTodayTasks] = useState<StudyTask[]>([])
  const [progressPercentage, setProgressPercentage] = useState(0)
  const [motivation, setMotivation] = useState('')
  const [loading, setLoading] = useState(true)
  const [showProfileSetup, setShowProfileSetup] = useState(false)
  const [studentProfile, setStudentProfile] = useState<any>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Type your thoughts, notes, or plan here...' }),
    ],
    content: '<p></p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-4',
      },
    },
  })

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (!token || !userData) {
        navigate('/login')
        return
      }

      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      if (parsedUser.role === 'admin') {
        navigate('/admin')
        return
      }

      const userId = parsedUser._id || parsedUser.id
      if (!userId) {
        console.error('No user ID found')
        return
      }

      // Update online status immediately on login
      try {
        await fetch(`/api/student-profile/${userId}/active`, { method: 'POST' })
      } catch (error) {
        console.error('Error updating online status:', error)
      }

      // Check if profile exists
      await checkProfile(userId)
      fetchDashboardData(userId)
    }

    loadUser()
  }, [navigate])

  useEffect(() => {
    // Update online status periodically
    if (user?._id || user?.id) {
      const userId = user._id || user.id
      // Update immediately
      fetch(`/api/student-profile/${userId}/active`, { method: 'POST' }).catch(() => {})
      
      // Then update every 30 seconds
      const interval = setInterval(() => {
        fetch(`/api/student-profile/${userId}/active`, { method: 'POST' }).catch(() => {})
      }, 30000) // Every 30 seconds

      return () => clearInterval(interval)
    }
  }, [user])

  const checkProfile = async (userId: string) => {
    try {
      const response = await fetch(`/api/student-profile/${userId}`)
      if (response.ok) {
        const data = await response.json()
        console.log('Profile check response:', data)
        if (data.success && data.profile) {
          setStudentProfile(data.profile)
          // Show profile setup if profile is incomplete or missing required fields
          if (!data.profile.isProfileComplete || !data.profile.name || !data.profile.class || !data.profile.board) {
            console.log('Profile incomplete, showing setup modal')
            setShowProfileSetup(true)
          }
        } else {
          // No profile found - show setup modal
          console.log('No profile found, showing setup modal')
          setShowProfileSetup(true)
        }
      } else {
        // API error - show setup modal
        console.log('API error, showing setup modal')
        setShowProfileSetup(true)
      }
    } catch (error) {
      console.error('Error checking profile:', error)
      // On error, show setup modal
      setShowProfileSetup(true)
    }
  }

  const fetchDashboardData = async (userId: string) => {
    setLoading(true)
    try {
      // Fetch study plan
      const planResponse = await getUserStudyPlan(userId)
      if (planResponse.success && planResponse.studyPlan) {
        const plan = planResponse.studyPlan
        const today = new Date().toISOString().split('T')[0]
        
        // Get today's tasks from daily plans
        const todayPlan = plan.dailyPlans?.find((dp: any) => {
          const planDate = new Date(dp.date).toISOString().split('T')[0]
          return planDate === today
        })

        let tasks: StudyTask[] = []
        if (todayPlan) {
          tasks = (todayPlan.morningTasks || []).map((task: any, index: number) => ({
            id: `task-${index}`,
            time: '9:00 AM',
            subject: task.subject || 'Study',
            chapter: task.topic || 'Morning Session',
            duration: task.duration || '2h',
            type: 'study',
            completed: false,
          }))
          setTodayTasks(tasks)
        }

        // Calculate progress
        const completedTasks = todayPlan?.completedTasks?.length || 0
        const totalTasks = tasks.length || 1
        setProgressPercentage(Math.round((completedTasks / totalTasks) * 100))
      }

      // Generate AI motivation
      await generateMotivation(userId)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMotivation = async (userId: string) => {
    try {
      const response = await fetch('/api/motivation/generate-motivation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      if (response.ok) {
        const data = await response.json()
        setMotivation(data.message || 'You\'re doing great! Keep pushing forward!')
      }
    } catch (error) {
      setMotivation('Every step forward is progress. Keep going!')
    }
  }

  const handleProfileComplete = async () => {
    setShowProfileSetup(false)
    // Refresh profile data
    const userId = user?._id || user?.id
    if (userId) {
      // Update online status immediately after profile completion
      try {
        await fetch(`/api/student-profile/${userId}/active`, { method: 'POST' })
      } catch (error) {
        console.error('Error updating online status:', error)
      }
      await checkProfile(userId)
      await fetchDashboardData(userId)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (!user) return null

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: FaBook },
    { id: 'subjects', label: 'My Subjects', icon: FaBook },
    { id: 'study-plan', label: 'Study Plan', icon: FaCalendar },
    { id: 'mock-tests', label: 'Mock Tests', icon: FaScroll },
    { id: 'revision', label: 'Revision Mode', icon: FaRedo },
    { id: 'leaderboard', label: 'Leaderboard', icon: FaTrophy },
    { id: 'progress', label: 'Progress Report', icon: FaChartLine },
    { id: 'ai-coach', label: 'AI Coach', icon: FaRobot },
    { id: 'settings', label: 'Settings', icon: FaCog },
  ]

  const quickAccessCards: QuickAccessCard[] = [
    {
      id: 'test',
      title: 'Take Test',
      description: 'Assess your knowledge',
      icon: FaScroll,
      color: 'bg-green-500',
      action: 'mock-tests',
    },
    {
      id: 'revise',
      title: 'Revise',
      description: 'Review concepts',
      icon: FaRedo,
      color: 'bg-purple-500',
      action: 'revision',
    },
    {
      id: 'concept',
      title: 'Watch Concept',
      description: 'Learn visually',
      icon: FaPlay,
      color: 'bg-blue-500',
      action: 'subjects',
    },
    {
      id: 'ask-ai',
      title: 'Ask AI',
      description: 'Get instant help',
      icon: FaRobot,
      color: 'bg-orange-500',
      action: 'ai-coach',
    },
  ]

  const toggleTask = (taskId: string) => {
    setTodayTasks((tasks) =>
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    )
    const completed = todayTasks.filter((t) => t.completed || t.id === taskId).length
    setProgressPercentage(Math.round((completed / todayTasks.length) * 100))
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'home':
        return (
          <div className="space-y-6">
            {/* Today's Study Tasks */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Today's Study Tasks</h2>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-16 relative">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        className="text-gray-200"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 28}`}
                        strokeDashoffset={`${2 * Math.PI * 28 * (1 - progressPercentage / 100)}`}
                        className="text-blue-600 transition-all duration-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-gray-900">{progressPercentage}%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {todayTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FaCalendar className="text-4xl mx-auto mb-2 opacity-50" />
                    <p>No tasks scheduled for today</p>
                    <button
                      onClick={() => setActiveSection('study-plan')}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Create Study Plan
                    </button>
                  </div>
                ) : (
                  todayTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-center gap-4 p-4 rounded-lg border transition ${
                        task.completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                          task.completed
                            ? 'bg-green-600 border-green-600'
                            : 'border-gray-300 hover:border-green-500'
                        }`}
                      >
                        {task.completed && <FaCheckCircle className="text-white text-xs" />}
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-500">{task.time}</span>
                          <span className="text-sm font-semibold text-gray-900">{task.subject}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{task.chapter}</p>
                      </div>
                      <span className="text-xs text-gray-500">{task.duration}</span>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Access Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickAccessCards.map((card) => {
                const Icon = card.icon
                return (
                  <motion.button
                    key={card.id}
                    onClick={() => setActiveSection(card.action)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition text-left group"
                  >
                    <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <Icon className="text-white text-xl" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{card.title}</h3>
                    <p className="text-sm text-gray-500">{card.description}</p>
                  </motion.button>
                )
              })}
            </div>

            {/* Motivation of the Day */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <FaRobot className="text-white text-xl" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">Motivation of the Day</h3>
                  <p className="text-gray-700">{motivation || 'Loading...'}</p>
                </div>
              </div>
            </div>

            {/* Mini Analytics */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <FaChartLine className="text-blue-600 text-2xl mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">68%</p>
                  <p className="text-sm text-gray-600">Overall Progress</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <FaFire className="text-green-600 text-2xl mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">7</p>
                  <p className="text-sm text-gray-600">Day Streak</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <FaTrophy className="text-purple-600 text-2xl mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">24</p>
                  <p className="text-sm text-gray-600">Achievements</p>
                </div>
              </div>
            </div>

            {/* Notes Workspace */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Notes</h3>
              <div className="border border-gray-300 rounded-lg min-h-[200px] bg-white">
                <EditorContent editor={editor} />
              </div>
            </div>
          </div>
        )

      case 'subjects':
        return <MySubjects />

      case 'study-plan':
        return <StudyPlanViewer />

      case 'mock-tests':
        return <MockTests />

      case 'revision':
        return <RevisionMode />

      case 'ai-coach':
        return (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Coach</h2>
              <p className="text-gray-600 mb-4">
                Your personal AI tutor that knows your progress, syllabus, and weak topics. Ask questions, get explanations, create study plans, or quiz yourself!
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  💡 Try asking: "Explain Ohm's Law in simplest terms" or "Create a 3-day crash plan for Physics" or "Quiz me on acids & bases"
                </p>
              </div>
            </div>
            <AICoach position="sidebar" defaultOpen={true} />
          </div>
        )

      case 'leaderboard':
        return <LeaderboardRewards />

      case 'progress':
        return <ProgressReport />

      default:
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {navItems.find((n) => n.id === activeSection)?.label || 'Section'}
            </h2>
            <p className="text-gray-600">Coming soon...</p>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Sidebar */}
      <motion.aside
        initial={{ x: sidebarOpen ? 0 : -260 }}
        animate={{ x: sidebarOpen ? 0 : -260 }}
        transition={{ duration: 0.3 }}
        className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm"
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <FaBook className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Eduwafer</h1>
              <p className="text-xs text-gray-500">Smart Workspace</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left ${
                  activeSection === item.id
                    ? 'bg-gray-100 text-gray-900 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="text-lg" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Profile Section */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <FaUserCircle className="text-white text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-900 font-semibold text-sm truncate">{user.name}</p>
              <p className="text-gray-500 text-xs truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition font-medium"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {activeSection === 'home' && 'Welcome Back!'}
                {activeSection === 'subjects' && 'My Subjects'}
                {activeSection === 'study-plan' && 'Study Plan'}
                {activeSection === 'mock-tests' && 'Mock Tests'}
                {activeSection === 'revision' && 'Revision Mode'}
                {activeSection === 'leaderboard' && 'Leaderboard'}
                {activeSection === 'progress' && 'Progress Report'}
                {activeSection === 'ai-coach' && 'AI Coach'}
                {activeSection === 'settings' && 'Settings'}
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {activeSection === 'home' && 'Your daily cockpit for exam success'}
              </p>
            </div>
            {activeSection === 'home' && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-200">
                  <FaFire className="text-orange-600" />
                  <span className="text-gray-900 font-semibold text-sm">7 Day Streak</span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className="max-w-7xl mx-auto p-8">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <FaSpinner className="animate-spin text-4xl text-blue-600" />
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </main>

      {/* Floating AI Coach */}
      <AICoach position="bottom" defaultOpen={false} />

      {/* Profile Setup Modal */}
          {showProfileSetup && (
            <ProfileSetup
              userId={user._id || user.id || '507f1f77bcf86cd799439013'}
              onComplete={handleProfileComplete}
            />
          )}
    </div>
  )
}
