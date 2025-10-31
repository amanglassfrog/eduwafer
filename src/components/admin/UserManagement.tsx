import { useState, useEffect } from 'react'
import { FaEdit, FaTrash, FaSearch, FaCircle, FaGraduationCap, FaCalendar, FaPhone, FaStar, FaBan, FaBullseye, FaExclamationTriangle } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([])
  const [profiles, setProfiles] = useState<any[]>([])
  const [onlineCount, setOnlineCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [filterBoard, setFilterBoard] = useState('')
  const [selectedProfile, setSelectedProfile] = useState<any>(null)

  useEffect(() => {
    fetchUsers()
    fetchOnlineCount()
    const interval = setInterval(fetchOnlineCount, 30000) // Update every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const [usersRes, profilesRes] = await Promise.all([
        fetch('/api/auth/users'),
        fetch('/api/student-profile'),
      ])

      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUsers(usersData.users || [])
      }

      if (profilesRes.ok) {
        const profilesData = await profilesRes.json()
        setProfiles(profilesData.profiles || [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchOnlineCount = async () => {
    try {
      const response = await fetch('/api/student-profile/stats/online')
      if (response.ok) {
        const data = await response.json()
        setOnlineCount(data.onlineCount || 0)
      }
    } catch (error) {
      console.error('Error fetching online count:', error)
    }
  }

  const getProfileForUser = (userId: string) => {
    return profiles.find((p) => p.userId?._id === userId || p.userId === userId)
  }

  const isOnline = (profile: any) => {
    if (!profile?.lastActiveAt) return false
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
    return new Date(profile.lastActiveAt) >= fiveMinutesAgo
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (!matchesSearch) return false

    const profile = getProfileForUser(user._id)
    if (filterClass && profile?.class !== parseInt(filterClass)) return false
    if (filterBoard && profile?.board !== filterBoard) return false

    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage students and view their profiles</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
            <div className="flex items-center gap-2">
              <FaCircle className="text-green-600 text-xs" />
              <span className="font-semibold text-gray-900">{onlineCount}</span>
              <span className="text-sm text-gray-600">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Classes</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>
            <option value="11">Class 11</option>
            <option value="12">Class 12</option>
          </select>
          <select
            value={filterBoard}
            onChange={(e) => setFilterBoard(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Boards</option>
            <option value="CBSE">CBSE</option>
            <option value="ICSE">ICSE</option>
            <option value="State Board">State Board</option>
          </select>
          <button
            onClick={fetchUsers}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Class</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Board</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Exam Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const profile = getProfileForUser(user._id)
                  const online = profile && isOnline(profile)
                  return (
                    <tr key={user._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        {online ? (
                          <FaCircle className="text-green-600 text-xs" title="Online" />
                        ) : (
                          <FaCircle className="text-gray-300 text-xs" title="Offline" />
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span>{user.name}</span>
                          {profile && !profile.isProfileComplete && (
                            <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
                              Incomplete
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4">
                        {profile?.class ? (
                          <span className="flex items-center gap-1">
                            <FaGraduationCap className="text-gray-400" />
                            Class {profile.class}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {profile?.board || <span className="text-gray-400">-</span>}
                      </td>
                      <td className="py-3 px-4">
                        {profile?.examDate ? (
                          <span className="flex items-center gap-1 text-sm">
                            <FaCalendar className="text-gray-400" />
                            {new Date(profile.examDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setSelectedProfile(profile)}
                            className="text-blue-600 hover:text-blue-800" 
                            title="View Profile"
                          >
                            <FaEdit />
                          </button>
                          <button className="text-red-600 hover:text-red-800" title="Delete">
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="text-center py-12 text-gray-500">No users found</div>
            )}
          </div>
        )}
      </div>

      {/* Profile Details Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedProfile(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Student Profile Details</h2>
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Name</label>
                      <p className="text-gray-900 mt-1">{selectedProfile.name || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Class</label>
                      <p className="text-gray-900 mt-1 flex items-center gap-1">
                        <FaGraduationCap className="text-gray-400" />
                        Class {selectedProfile.class || '-'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Board</label>
                      <p className="text-gray-900 mt-1">{selectedProfile.board || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                      <p className="text-gray-900 mt-1 flex items-center gap-1">
                        <FaCalendar className="text-gray-400" />
                        {selectedProfile.dateOfBirth 
                          ? new Date(selectedProfile.dateOfBirth).toLocaleDateString() 
                          : '-'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Exam Date</label>
                      <p className="text-gray-900 mt-1 flex items-center gap-1">
                        <FaCalendar className="text-gray-400" />
                        {selectedProfile.examDate 
                          ? new Date(selectedProfile.examDate).toLocaleDateString() 
                          : '-'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">School ID</label>
                      <p className="text-gray-900 mt-1">{selectedProfile.schoolId || '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Parent Contact</label>
                      <p className="text-gray-900 mt-1 flex items-center gap-1">
                        <FaPhone className="text-gray-400" />
                        {selectedProfile.parentContact || '-'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Subjects */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Subjects</h3>
                  {selectedProfile.subjects && selectedProfile.subjects.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedProfile.subjects.map((subject: any) => (
                        <span
                          key={subject._id || subject}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                        >
                          {subject.name || subject}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No subjects selected</p>
                  )}
                </div>

                {/* Favorite Subject */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaStar className="text-yellow-500" />
                    Favorite Subject
                  </h3>
                  {selectedProfile.favoriteSubject ? (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm inline-flex items-center gap-2">
                      <FaStar className="text-yellow-500" />
                      {selectedProfile.favoriteSubject.name || selectedProfile.favoriteSubject}
                    </span>
                  ) : (
                    <p className="text-gray-500">Not specified</p>
                  )}
                </div>

                {/* Avoided Subjects */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaBan className="text-red-500" />
                    Avoided Subjects
                  </h3>
                  {selectedProfile.avoidedSubjects && selectedProfile.avoidedSubjects.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedProfile.avoidedSubjects.map((subject: any) => (
                        <span
                          key={subject._id || subject}
                          className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm inline-flex items-center gap-2"
                        >
                          <FaBan className="text-red-500" />
                          {subject.name || subject}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">None specified</p>
                  )}
                </div>

                {/* General Weakness */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaExclamationTriangle className="text-orange-500" />
                    General Weakness
                  </h3>
                  {selectedProfile.generalWeakness ? (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <p className="text-gray-700">{selectedProfile.generalWeakness}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500">Not specified</p>
                  )}
                </div>

                {/* Target Score */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaBullseye className="text-blue-500" />
                    Target Score
                  </h3>
                  {selectedProfile.targetScore !== undefined ? (
                    <div className="flex items-center gap-4">
                      <div className="flex-1 bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-blue-600 h-4 rounded-full flex items-center justify-end pr-2"
                          style={{ width: `${selectedProfile.targetScore}%` }}
                        >
                          <span className="text-white text-xs font-semibold">
                            {selectedProfile.targetScore}%
                          </span>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-gray-900">
                        {selectedProfile.targetScore}%
                      </span>
                    </div>
                  ) : (
                    <p className="text-gray-500">Not specified</p>
                  )}
                </div>

                {/* Profile Status */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Profile Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      selectedProfile.isProfileComplete
                        ? 'bg-green-100 text-green-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {selectedProfile.isProfileComplete ? 'Complete' : 'Incomplete'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
