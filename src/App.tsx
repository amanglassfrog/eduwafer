import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import Chatbot from './pages/Chatbot'
import StudyPlanGenerator from './pages/StudyPlanGenerator'
import ParentDashboard from './pages/ParentDashboard'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/parent" element={<ParentDashboard />} />
        {/* Public demo routes - kept for testing, but features integrated in dashboards */}
        <Route path="/study-plan" element={<StudyPlanGenerator />} />
        <Route path="/chat" element={<Chatbot />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
