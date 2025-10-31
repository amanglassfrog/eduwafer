import express from 'express'
import { StudentProfile } from '../models/StudentProfile'
import User from '../models/User'
import { Subject } from '../models/Subject'

const router = express.Router()

// IMPORTANT: More specific routes must come before general routes
// Order matters in Express - more specific routes should be defined first

// Update last active time (must come before /:userId route)
router.post('/:userId/active', async (req, res) => {
  try {
    const { userId } = req.params
    console.log('Updating active status for user:', userId)
    
    // Try to find existing profile
    let result = await StudentProfile.findOne({ userId })
    
    if (!result) {
      // Create a minimal profile if it doesn't exist (for online tracking)
      console.log('No profile found, creating minimal profile for online tracking')
      const user = await User.findById(userId)
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' })
      }
      
      result = await StudentProfile.create({
        userId,
        name: user.name || 'Unknown',
        class: 10, // Default - will be updated during profile setup
        board: 'CBSE', // Default - will be updated during profile setup
        isProfileComplete: false,
        lastActiveAt: new Date(),
      })
      console.log('Created minimal profile for user:', userId)
    } else {
      // Update existing profile
      result.lastActiveAt = new Date()
      await result.save()
      console.log('Updated active status for existing profile')
    }
    
    res.json({ success: true, lastActiveAt: result.lastActiveAt })
  } catch (error: any) {
    console.error('Error updating active status:', error)
    res.status(500).json({ success: false, message: 'Error updating active status', error: error.message })
  }
})

// Get online users count (must come before /:userId route)
router.get('/stats/online', async (req, res) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
    console.log('Checking online users since:', fiveMinutesAgo)

    const onlineProfiles = await StudentProfile.find({
      lastActiveAt: { $gte: fiveMinutesAgo },
    }).select('userId lastActiveAt')
    
    console.log('Found online profiles:', onlineProfiles.length)
    onlineProfiles.forEach((p: any) => {
      console.log(`- User ${p.userId}: Last active at ${p.lastActiveAt}`)
    })

    res.json({ success: true, onlineCount: onlineProfiles.length })
  } catch (error: any) {
    console.error('Error fetching online users:', error)
    res.status(500).json({ success: false, message: 'Error fetching online users', error: error.message })
  }
})

// Create or update student profile
router.post('/setup', async (req, res) => {
  try {
    const {
      userId,
      name,
      class: classNum,
      board,
      dateOfBirth,
      examDate,
      subjects,
      favoriteSubject,
      avoidedSubjects,
      generalWeakness,
      targetScore,
      schoolId,
      parentContact,
    } = req.body

    if (!userId || !name || !classNum || !board) {
      return res.status(400).json({ success: false, message: 'Missing required fields' })
    }

    const profileData: any = {
      userId,
      name,
      class: classNum,
      board,
      isProfileComplete: true,
      lastActiveAt: new Date(),
    }

    if (dateOfBirth) profileData.dateOfBirth = new Date(dateOfBirth)
    if (examDate) profileData.examDate = new Date(examDate)
    if (schoolId) profileData.schoolId = schoolId
    if (parentContact) profileData.parentContact = parentContact
    if (subjects && Array.isArray(subjects)) profileData.subjects = subjects
    if (favoriteSubject) profileData.favoriteSubject = favoriteSubject
    if (avoidedSubjects && Array.isArray(avoidedSubjects)) profileData.avoidedSubjects = avoidedSubjects
    if (generalWeakness) profileData.generalWeakness = generalWeakness
    if (targetScore !== undefined) profileData.targetScore = targetScore

    const profile = await StudentProfile.findOneAndUpdate(
      { userId },
      profileData,
      { upsert: true, new: true }
    )
      .populate('subjects', 'name class board')
      .populate('favoriteSubject', 'name class board')
      .populate('avoidedSubjects', 'name class board')

    res.json({ success: true, profile })
  } catch (error: any) {
    console.error('Error setting up profile:', error)
    res.status(500).json({ success: false, message: 'Error setting up profile', error: error.message })
  }
})

// Get all student profiles (for admin) - must come before /:userId
router.get('/', async (req, res) => {
  try {
    const { class: classNum, board, search } = req.query
    const query: any = {}

    if (classNum) query.class = parseInt(classNum as string)
    if (board) query.board = board
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]
    }

    const profiles = await StudentProfile.find(query)
      .populate('userId', 'email')
      .populate('subjects', 'name class board')
      .populate('favoriteSubject', 'name class board')
      .populate('avoidedSubjects', 'name class board')
      .sort({ createdAt: -1 })
      .lean()

    res.json({ success: true, profiles })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching profiles', error: error.message })
  }
})

// Get student profile - must come last as it's a catch-all route
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const profile = await StudentProfile.findOne({ userId })
      .populate('subjects', 'name class board')
      .populate('favoriteSubject', 'name class board')
      .populate('avoidedSubjects', 'name class board')
      .lean()

    if (!profile) {
      return res.json({ success: false, profile: null })
    }

    res.json({ success: true, profile })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching profile', error: error.message })
  }
})

export default router
