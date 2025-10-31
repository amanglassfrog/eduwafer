import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FaBook,
  FaList,
  FaFolder,
  FaQuestionCircle,
  FaUsers,
  FaSignOutAlt,
  FaHome,
  FaCreditCard,
  FaTrophy,
  FaChartLine,
  FaBars,
  FaGraduationCap,
  FaCalendar,
  FaBell,
  FaRobot,
} from 'react-icons/fa'

import SubjectManagement from '../components/admin/SubjectManagement'
import ChapterManagement from '../components/admin/ChapterManagement'
import TopicManagement from '../components/admin/TopicManagement'
import QuestionManagement from '../components/admin/QuestionManagement'
import UserManagement from '../components/admin/UserManagement'
import SyllabusManager from '../components/admin/SyllabusManager'
import TestGenerator from '../components/admin/TestGenerator'
import ContentLibrary from '../components/admin/ContentLibrary'
import StudyPlanDesigner from '../components/admin/StudyPlanDesigner'
import AnalyticsDashboard from '../components/admin/AnalyticsDashboard'
import AIOptimizationDashboard from '../components/admin/AIOptimizationDashboard'
import AnnouncementStudio from '../components/admin/AnnouncementStudio'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const sections = [
    { id: 'home', label: 'Dashboard', icon: FaHome },
    { id: 'content-library', label: 'Content Library', icon: FaBook },
    { id: 'syllabus', label: 'Syllabus Manager', icon: FaBook },
    { id: 'study-plans', label: 'Study Plans', icon: FaCalendar },
    { id: 'tests', label: 'Test Generator', icon: FaGraduationCap },
    { id: 'announcements', label: 'Announcements', icon: FaBell },
    { id: 'subjects', label: 'Subjects', icon: FaBook },
    { id: 'chapters', label: 'Chapters', icon: FaList },
    { id: 'topics', label: 'Topics', icon: FaFolder },
    { id: 'questions', label: 'Questions', icon: FaQuestionCircle },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'subscriptions', label: 'Subscriptions', icon: FaCreditCard },
    { id: 'gamification', label: 'Gamification', icon: FaTrophy },
    { id: 'analytics', label: 'Analytics', icon: FaChartLine },
    { id: 'ai-optimization', label: 'AI Optimization', icon: FaRobot },
  ]

  const renderContent = () => {
    switch (activeSection) {
      case 'home':
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Manage content, users, and platform settings</p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <FaUsers className="text-blue-600 text-xl" />
                  </div>
                  <div className="text-blue-600 text-sm font-semibold">+23</div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Total Users</p>
                  <p className="text-gray-900 text-3xl font-bold mb-2">1,234</p>
                  <p className="text-gray-400 text-xs">This month</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <FaQuestionCircle className="text-green-600 text-xl" />
                  </div>
                  <div className="text-green-600 text-sm font-semibold">+145</div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Total Questions</p>
                  <p className="text-gray-900 text-3xl font-bold mb-2">5,678</p>
                  <p className="text-gray-400 text-xs">This week</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                    <FaCreditCard className="text-purple-600 text-xl" />
                  </div>
                  <div className="text-purple-600 text-sm font-semibold">72%</div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Active Subscriptions</p>
                  <p className="text-gray-900 text-3xl font-bold mb-2">890</p>
                  <p className="text-gray-400 text-xs">Active rate</p>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                    <FaChartLine className="text-orange-600 text-xl" />
                  </div>
                  <div className="text-orange-600 text-sm font-semibold">↗ +8%</div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">Daily Active</p>
                  <p className="text-gray-900 text-3xl font-bold mb-2">456</p>
                  <p className="text-gray-400 text-xs">Vs yesterday</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveSection('questions')}
                  className="p-5 rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition text-left group"
                >
                  <FaQuestionCircle className="text-blue-600 text-2xl mb-3 group-hover:scale-110 transition-transform" />
                  <p className="text-gray-900 font-semibold text-sm">Add Questions</p>
                  <p className="text-gray-500 text-xs mt-1">Create new content</p>
                </button>
                <button
                  onClick={() => setActiveSection('users')}
                  className="p-5 rounded-lg border-2 border-gray-200 hover:border-green-300 hover:bg-green-50 transition text-left group"
                >
                  <FaUsers className="text-green-600 text-2xl mb-3 group-hover:scale-110 transition-transform" />
                  <p className="text-gray-900 font-semibold text-sm">Manage Users</p>
                  <p className="text-gray-500 text-xs mt-1">User controls</p>
                </button>
                <button
                  onClick={() => setActiveSection('syllabus')}
                  className="p-5 rounded-lg border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition text-left group"
                >
                  <FaBook className="text-purple-600 text-2xl mb-3 group-hover:scale-110 transition-transform" />
                  <p className="text-gray-900 font-semibold text-sm">Syllabus Manager</p>
                  <p className="text-gray-500 text-xs mt-1">Organize content</p>
                </button>
              </div>
            </div>
          </div>
        )
      case 'content-library':
        return <ContentLibrary />
      case 'tests':
        return <TestGenerator />
      case 'study-plans':
        return <StudyPlanDesigner />
      case 'announcements':
        return <AnnouncementStudio />
      case 'syllabus':
        return <SyllabusManager />
      case 'subjects':
        return <SubjectManagement />
      case 'chapters':
        return <ChapterManagement />
      case 'topics':
        return <TopicManagement />
      case 'questions':
        return <QuestionManagement />
      case 'users':
        return <UserManagement />
      case 'subscriptions':
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Subscription Management</h3>
            <p className="text-gray-500">Coming soon... Subscription management interface</p>
          </div>
        )
      case 'gamification':
        return (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Gamification Settings</h3>
            <p className="text-gray-500">Coming soon... Configure achievements, points, badges</p>
          </div>
        )
      case 'analytics':
        return <AnalyticsDashboard />
      case 'ai-optimization':
        return <AIOptimizationDashboard />
      default:
        return <SubjectManagement />
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar - Notion Style */}
      <motion.aside
        initial={{ x: sidebarOpen ? 0 : -260 }}
        animate={{ x: sidebarOpen ? 0 : -260 }}
        transition={{ duration: 0.3 }}
        className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <FaBook className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Eduwafer</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {sections.map((section, idx) => {
            const Icon = section.icon
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left ${
                  activeSection === section.id
                    ? 'bg-gray-100 text-gray-900 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="text-lg" />
                <span>{section.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition font-medium"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <FaBars className="text-xl" />
            </button>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 ml-4">
                {sections.find((s) => s.id === activeSection)?.label}
              </h2>
            </div>
            <div className="w-8" />
          </div>
        </header>

        {/* Page Content */}
        <main className={`flex-1 overflow-auto bg-gray-50`}>
          <div className="max-w-7xl mx-auto p-8">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  )
}
