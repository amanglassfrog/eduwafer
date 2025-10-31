import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaGraduationCap, FaCalendar, FaSchool, FaUser, FaPhone, FaTimes, FaStar, FaBan, FaBullseye, FaExclamationTriangle } from 'react-icons/fa'

interface ProfileSetupProps {
  userId: string
  onComplete: () => void
}

interface Subject {
  _id: string
  name: string
  class: number
  board: string
}

export default function ProfileSetup({ userId, onComplete }: ProfileSetupProps) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [favoriteSubject, setFavoriteSubject] = useState<string>('')
  const [avoidedSubjects, setAvoidedSubjects] = useState<string[]>([])
  const [formData, setFormData] = useState({
    name: '',
    class: '',
    board: 'CBSE',
    dateOfBirth: '',
    examDate: '',
    schoolId: '',
    parentContact: '',
    generalWeakness: '',
    targetScore: '',
  })

  useEffect(() => {
    if (step === 2 && formData.class && formData.board) {
      fetchSubjects()
    }
  }, [formData.class, formData.board, step])

  const fetchSubjects = async () => {
    if (!formData.class || !formData.board) return

    try {
      const response = await fetch(`/api/subjects?class=${formData.class}&board=${formData.board}`)
      if (response.ok) {
        const data = await response.json()
        setSubjects(data.subjects || data || [])
      }
    } catch (error) {
      console.error('Error fetching subjects:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1 && (!formData.name || !formData.class || !formData.board)) {
      alert('Please fill all required fields')
      return
    }
    if (step === 2 && selectedSubjects.length === 0) {
      alert('Please select at least one subject')
      return
    }
    if (step === 3 && (!favoriteSubject || !formData.targetScore)) {
      alert('Please select your favorite subject and set your target score')
      return
    }

    if (step === 3) {
      setLoading(true)
      try {
        const response = await fetch('/api/student-profile/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            ...formData,
            subjects: selectedSubjects,
            favoriteSubject,
            avoidedSubjects,
            targetScore: formData.targetScore ? parseInt(formData.targetScore) : undefined,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            onComplete()
          } else {
            alert('Error: ' + (data.message || 'Failed to save profile'))
          }
        } else {
          alert('Failed to save profile')
        }
      } catch (error) {
        console.error('Error saving profile:', error)
        alert('Failed to save profile')
      } finally {
        setLoading(false)
      }
    } else {
      setStep(step + 1)
    }
  }

  const toggleSubject = (subjectId: string) => {
    if (selectedSubjects.includes(subjectId)) {
      setSelectedSubjects(selectedSubjects.filter((id) => id !== subjectId))
      // Remove from favorite if deselected
      if (favoriteSubject === subjectId) {
        setFavoriteSubject('')
      }
      // Remove from avoided if deselected
      setAvoidedSubjects(avoidedSubjects.filter((id) => id !== subjectId))
    } else {
      setSelectedSubjects([...selectedSubjects, subjectId])
    }
  }

  const toggleFavorite = (subjectId: string) => {
    if (favoriteSubject === subjectId) {
      setFavoriteSubject('')
    } else {
      setFavoriteSubject(subjectId)
      // Remove from avoided if selected as favorite
      setAvoidedSubjects(avoidedSubjects.filter((id) => id !== subjectId))
    }
  }

  const toggleAvoided = (subjectId: string) => {
    if (avoidedSubjects.includes(subjectId)) {
      setAvoidedSubjects(avoidedSubjects.filter((id) => id !== subjectId))
    } else {
      setAvoidedSubjects([...avoidedSubjects, subjectId])
      // Remove from favorite if selected as avoided
      if (favoriteSubject === subjectId) {
        setFavoriteSubject('')
      }
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Complete Your Profile</h2>
            <p className="text-sm text-gray-500 mt-1">Step {step} of 3</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-gray-300'}`} />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaGraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <select
                      value={formData.class}
                      onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Class</option>
                      <option value="9">Class 9</option>
                      <option value="10">Class 10</option>
                      <option value="11">Class 11</option>
                      <option value="12">Class 12</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Board <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.board}
                    onChange={(e) => setFormData({ ...formData, board: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE</option>
                    <option value="State Board">State Board</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <FaCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Exam Date
                  </label>
                  <div className="relative">
                    <FaCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={formData.examDate}
                      onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    School ID (Optional)
                  </label>
                  <div className="relative">
                    <FaSchool className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={formData.schoolId}
                      onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Parent Contact (Optional)
                  </label>
                  <div className="relative">
                    <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.parentContact}
                      onChange={(e) => setFormData({ ...formData, parentContact: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Your Subjects</h3>
                <p className="text-sm text-gray-600 mb-4">Choose the subjects you want to study</p>
                {subjects.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No subjects available for {formData.board} Class {formData.class}</p>
                    <p className="text-sm mt-2">Please go back and select a different class/board</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-3">
                    {subjects.map((subject) => (
                      <button
                        key={subject._id}
                        type="button"
                        onClick={() => toggleSubject(subject._id)}
                        className={`p-4 rounded-lg border-2 transition text-left ${
                          selectedSubjects.includes(subject._id)
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">{subject.name}</span>
                          {selectedSubjects.includes(subject._id) && (
                            <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs">✓</span>
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaStar className="text-yellow-500" />
                  Select Your Favorite Subject
                </h3>
                <p className="text-sm text-gray-600 mb-4">Choose the subject you like most</p>
                <div className="grid md:grid-cols-2 gap-3">
                  {subjects.filter((s) => selectedSubjects.includes(s._id)).map((subject) => (
                    <button
                      key={subject._id}
                      type="button"
                      onClick={() => toggleFavorite(subject._id)}
                      className={`p-4 rounded-lg border-2 transition text-left ${
                        favoriteSubject === subject._id
                          ? 'border-yellow-500 bg-yellow-50'
                          : 'border-gray-200 hover:border-yellow-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{subject.name}</span>
                        {favoriteSubject === subject._id && (
                          <FaStar className="text-yellow-500" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaBan className="text-red-500" />
                  Subjects You Avoid (Optional)
                </h3>
                <p className="text-sm text-gray-600 mb-4">Select subjects you find challenging</p>
                <div className="grid md:grid-cols-2 gap-3">
                  {subjects.filter((s) => selectedSubjects.includes(s._id)).map((subject) => (
                    <button
                      key={subject._id}
                      type="button"
                      onClick={() => toggleAvoided(subject._id)}
                      className={`p-4 rounded-lg border-2 transition text-left ${
                        avoidedSubjects.includes(subject._id)
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-red-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{subject.name}</span>
                        {avoidedSubjects.includes(subject._id) && (
                          <FaBan className="text-red-500" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  General Weakness <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FaExclamationTriangle className="absolute left-3 top-3 text-gray-400" />
                  <textarea
                    value={formData.generalWeakness}
                    onChange={(e) => setFormData({ ...formData, generalWeakness: e.target.value })}
                    placeholder="Describe your general weaknesses (e.g., 'Struggling with problem-solving in Physics', 'Need more practice in Algebra')"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <FaBullseye className="text-blue-500" />
                  Target Score (%) <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 mb-2">Your goal score based on current ability</p>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.targetScore}
                  onChange={(e) => setFormData({ ...formData, targetScore: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 85"
                  required
                />
              </div>
            </motion.div>
          )}

          <div className="flex gap-4 pt-4 border-t border-gray-200">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Saving...' : step === 3 ? 'Complete Setup' : 'Next'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
