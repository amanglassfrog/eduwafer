import express from 'express'
import { Test } from '../models/Test'
import { Question } from '../models/Question'
import { Subject } from '../models/Subject'

const router = express.Router()

// Get all tests
router.get('/', async (req, res) => {
  try {
    const tests = await Test.find()
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
    res.json({ success: true, tests })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching tests', error: error.message })
  }
})

// Get test by ID
router.get('/:id', async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')
      .populate('questions.questionId')
    
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' })
    }
    res.json({ success: true, test })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching test', error: error.message })
  }
})

// Generate test with AI
router.post('/generate', async (req, res) => {
  try {
    const { subjectId, class: classNum, duration, difficultyMix, totalMarks, mode } = req.body

    if (!subjectId) {
      return res.status(400).json({ success: false, message: 'Subject ID is required' })
    }

    const subject = await Subject.findById(subjectId)
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' })
    }

    console.log('Generating test for:', { subjectId, class: classNum, totalMarks, difficultyMix })

    // Fetch ALL questions first, then filter by subject relationship
    const allQuestions = await Question.find()
      .populate('subjectId', 'name class')
      .populate('topicId', 'title chapterId')
      .populate({
        path: 'topicId',
        populate: {
          path: 'chapterId',
          select: 'title chapterNumber subjectId',
          populate: {
            path: 'subjectId',
            select: 'name class _id',
          },
        },
      })

    console.log(`Found ${allQuestions.length} total questions before filtering`)

    // Filter questions by subjectId (try multiple ways)
    const subjectIdStr = subjectId.toString()
    const subjectQuestions = allQuestions.filter((q: any) => {
      // Method 1: Direct subjectId match (populated or ObjectId)
      if (q.subjectId) {
        let qSubjectId: string
        if (typeof q.subjectId === 'object' && q.subjectId._id) {
          qSubjectId = q.subjectId._id.toString()
        } else if (typeof q.subjectId === 'object' && q.subjectId.toString) {
          qSubjectId = q.subjectId.toString()
        } else {
          qSubjectId = String(q.subjectId)
        }
        if (qSubjectId === subjectIdStr) {
          console.log(`  ✓ Matched via direct subjectId: ${q._id}`)
          return true
        }
      }
      
      // Method 2: Match via topic -> chapter -> subject
      if (q.topicId && q.topicId.chapterId) {
        const chapter = q.topicId.chapterId
        if (chapter.subjectId) {
          let chSubjectId: string
          if (typeof chapter.subjectId === 'object' && chapter.subjectId._id) {
            chSubjectId = chapter.subjectId._id.toString()
          } else if (typeof chapter.subjectId === 'object' && chapter.subjectId.toString) {
            chSubjectId = chapter.subjectId.toString()
          } else {
            chSubjectId = String(chapter.subjectId)
          }
          if (chSubjectId === subjectIdStr) {
            console.log(`  ✓ Matched via chapter->subject: ${q._id}`)
            return true
          }
        }
      }
      
      return false
    })

    console.log(`Filtered to ${subjectQuestions.length} questions for subject ${subjectId}`)
    
    // Debug: Show sample of questions that didn't match
    if (subjectQuestions.length === 0 && allQuestions.length > 0) {
      console.log('Sample of non-matching questions:')
      allQuestions.slice(0, 3).forEach((q: any, idx: number) => {
        console.log(`  Question ${idx + 1}:`)
        console.log(`    - _id: ${q._id}`)
        console.log(`    - subjectId: ${q.subjectId ? (q.subjectId._id || q.subjectId) : 'MISSING'}`)
        console.log(`    - topicId: ${q.topicId ? q.topicId._id : 'MISSING'}`)
        if (q.topicId && q.topicId.chapterId) {
          console.log(`    - chapter.subjectId: ${q.topicId.chapterId.subjectId ? (q.topicId.chapterId.subjectId._id || q.topicId.chapterId.subjectId) : 'MISSING'}`)
        }
      })
    }

    if (subjectQuestions.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: `No questions available for "${subject.name}". Please add questions first in the Question Bank.`,
        hint: 'Go to Admin Dashboard → Question Management → Add questions manually or use AI generation to create questions for this subject.'
      })
    }

    // Calculate question distribution based on marks
    // Section A: MCQ (1 mark each) - typically 20 questions = 20 marks
    // Section B: Short answer (2-3 marks each) - typically 6-8 questions = 18-24 marks
    // Section C: Long answer (5-6 marks each) - typically 6-8 questions = 30-48 marks
    
    const sectionAMarks = Math.floor(totalMarks * 0.25) // 25% for MCQs
    const sectionBMarks = Math.floor(totalMarks * 0.35) // 35% for short answers
    const sectionCMarks = totalMarks - sectionAMarks - sectionBMarks // Remaining for long answers

    const testQuestions: any[] = []
    let order = 1
    let totalMarksUsed = 0

    // Section A: MCQs (1 mark each)
    const mcqPool = subjectQuestions.filter((q: any) => q.type === 'mcq')
    const easyMCQs = mcqPool.filter((q: any) => q.difficulty === 'easy')
    const mediumMCQs = mcqPool.filter((q: any) => q.difficulty === 'medium')
    const hardMCQs = mcqPool.filter((q: any) => q.difficulty === 'hard')
    
    console.log(`MCQ breakdown: ${easyMCQs.length} easy, ${mediumMCQs.length} medium, ${hardMCQs.length} hard`)
    
    const easyMCQCount = Math.floor(sectionAMarks * (difficultyMix.easy / 100))
    const mediumMCQCount = Math.floor(sectionAMarks * (difficultyMix.medium / 100))
    const hardMCQCount = sectionAMarks - easyMCQCount - mediumMCQCount

    // Select MCQs
    const selectedMCQs = [
      ...easyMCQs.slice(0, Math.min(easyMCQCount, easyMCQs.length)),
      ...mediumMCQs.slice(0, Math.min(mediumMCQCount, mediumMCQs.length)),
      ...hardMCQs.slice(0, Math.min(hardMCQCount, hardMCQs.length)),
    ].slice(0, sectionAMarks)

    console.log(`Selected ${selectedMCQs.length} MCQs for Section A`)

    selectedMCQs.forEach((q: any) => {
      testQuestions.push({
        questionId: q._id,
        section: 'A',
        marks: 1,
        order: order++,
      })
      totalMarksUsed += 1
    })

    // Section B: Short answer (2-3 marks)
    const shortPool = subjectQuestions.filter((q: any) => 
      (q.type === 'subjective' || q.type === 'numeric') && q.marks >= 2 && q.marks <= 3
    )
    
    const easyShort = shortPool.filter((q: any) => q.difficulty === 'easy')
    const mediumShort = shortPool.filter((q: any) => q.difficulty === 'medium')
    const hardShort = shortPool.filter((q: any) => q.difficulty === 'hard')

    console.log(`Short answer breakdown: ${easyShort.length} easy, ${mediumShort.length} medium, ${hardShort.length} hard`)

    let sectionBMarksUsed = 0
    const selectedShort: any[] = []

    // Add questions until we reach the target marks
    const easyShortCount = Math.floor(sectionBMarks * (difficultyMix.easy / 100))
    const mediumShortCount = Math.floor(sectionBMarks * (difficultyMix.medium / 100))
    const hardShortCount = sectionBMarks - easyShortCount - mediumShortCount

    for (const q of [...easyShort, ...mediumShort, ...hardShort]) {
      if (sectionBMarksUsed + q.marks <= sectionBMarks && selectedShort.length < 15) {
        selectedShort.push(q)
        sectionBMarksUsed += q.marks
        if (sectionBMarksUsed >= sectionBMarks * 0.9) break // 90% of target is enough
      }
    }

    console.log(`Selected ${selectedShort.length} short answer questions for Section B`)

    selectedShort.forEach((q: any) => {
      testQuestions.push({
        questionId: q._id,
        section: 'B',
        marks: q.marks,
        order: order++,
      })
      totalMarksUsed += q.marks
    })

    // Section C: Long answer (5-6 marks)
    const longPool = subjectQuestions.filter((q: any) => 
      (q.type === 'subjective' || q.type === 'numeric') && q.marks >= 5
    )
    
    const easyLong = longPool.filter((q: any) => q.difficulty === 'easy')
    const mediumLong = longPool.filter((q: any) => q.difficulty === 'medium')
    const hardLong = longPool.filter((q: any) => q.difficulty === 'hard')

    console.log(`Long answer breakdown: ${easyLong.length} easy, ${mediumLong.length} medium, ${hardLong.length} hard`)

    let sectionCMarksUsed = 0
    const selectedLong: any[] = []

    const easyLongCount = Math.floor(sectionCMarks * (difficultyMix.easy / 100))
    const mediumLongCount = Math.floor(sectionCMarks * (difficultyMix.medium / 100))
    const hardLongCount = sectionCMarks - easyLongCount - mediumLongCount

    for (const q of [...easyLong, ...mediumLong, ...hardLong]) {
      if (sectionCMarksUsed + q.marks <= sectionCMarks && selectedLong.length < 10) {
        selectedLong.push(q)
        sectionCMarksUsed += q.marks
        if (sectionCMarksUsed >= sectionCMarks * 0.85) break // 85% of target is enough
      }
    }

    console.log(`Selected ${selectedLong.length} long answer questions for Section C`)

    selectedLong.forEach((q: any) => {
      testQuestions.push({
        questionId: q._id,
        section: 'C',
        marks: q.marks,
        order: order++,
      })
      totalMarksUsed += q.marks
    })

    if (testQuestions.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Could not generate test. Available questions don't match the criteria. Found ${allQuestions.length} questions but none match the required sections/marks distribution.` 
      })
    }

    // Shuffle questions within each section for randomization
    const sectionA = testQuestions.filter((q) => q.section === 'A')
    const sectionB = testQuestions.filter((q) => q.section === 'B')
    const sectionC = testQuestions.filter((q) => q.section === 'C')

    // Shuffle and reorder
    const shuffledA = sectionA.sort(() => Math.random() - 0.5)
    const shuffledB = sectionB.sort(() => Math.random() - 0.5)
    const shuffledC = sectionC.sort(() => Math.random() - 0.5)

    // Reassign order
    let newOrder = 1
    shuffledA.forEach((q) => { q.order = newOrder++ })
    shuffledB.forEach((q) => { q.order = newOrder++ })
    shuffledC.forEach((q) => { q.order = newOrder++ })

    const finalQuestions = [...shuffledA, ...shuffledB, ...shuffledC]

    console.log(`Generated test with ${finalQuestions.length} questions, total marks: ${totalMarksUsed}`)

    res.json({
      success: true,
      test: {
        questions: finalQuestions,
        totalMarks: totalMarksUsed,
        questionCount: finalQuestions.length,
        sectionBreakdown: {
          A: shuffledA.length,
          B: shuffledB.length,
          C: shuffledC.length,
        },
      },
    })
  } catch (error: any) {
    console.error('Error generating test:', error)
    res.status(500).json({ success: false, message: 'Error generating test', error: error.message })
  }
})

// Create test
router.post('/', async (req, res) => {
  try {
    const testData = {
      ...req.body,
      createdBy: req.body.createdBy || '507f1f77bcf86cd799439011', // Demo admin ID
    }

    const test = new Test(testData)
    await test.save()

    const populated = await Test.findById(test._id)
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')

    res.json({ success: true, test: populated })
  } catch (error: any) {
    console.error('Error creating test:', error)
    res.status(500).json({ success: false, message: 'Error creating test', error: error.message })
  }
})

// Update test
router.put('/:id', async (req, res) => {
  try {
    const test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('subjectId', 'name class')
      .populate('createdBy', 'name email')

    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' })
    }

    res.json({ success: true, test })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error updating test', error: error.message })
  }
})

// Delete test
router.delete('/:id', async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id)
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' })
    }
    res.json({ success: true, message: 'Test deleted successfully' })
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error deleting test', error: error.message })
  }
})

// Generate PDF preview (can be used for saved tests or preview)
router.post('/preview/pdf', async (req, res) => {
  try {
    const testData = req.body // Accept test data directly for preview

    if (!testData || !testData.questions || testData.questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Test data with questions is required' })
    }

    // Fetch question details
    const questionIds = testData.questions.map((q: any) => q.questionId)
    const questions = await Question.find({ _id: { $in: questionIds } })

    // Map questions by ID for easy lookup
    const questionMap = new Map(questions.map((q: any) => [q._id.toString(), q]))

    // Build HTML
    res.setHeader('Content-Type', 'text/html')
    res.send(generateTestHTML(testData, questionMap))
  } catch (error: any) {
    console.error('Error generating PDF preview:', error)
    res.status(500).json({ success: false, message: 'Error generating PDF preview', error: error.message })
  }
})

// Generate PDF preview for saved test
router.get('/:id/pdf', async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)
      .populate('subjectId', 'name class')
      .populate('questions.questionId')

    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' })
    }

    // Build HTML
    res.setHeader('Content-Type', 'text/html')
    res.send(generateTestHTML(test, null))
  } catch (error: any) {
    console.error('Error generating PDF:', error)
    res.status(500).json({ success: false, message: 'Error generating PDF', error: error.message })
  }
})

function generateTestHTML(test: any, questionMap?: Map<string, any>) {
  const sections = {
    A: test.questions.filter((q: any) => q.section === 'A').sort((a: any, b: any) => a.order - b.order),
    B: test.questions.filter((q: any) => q.section === 'B').sort((a: any, b: any) => a.order - b.order),
    C: test.questions.filter((q: any) => q.section === 'C').sort((a: any, b: any) => a.order - b.order),
  }

  let html = ''

  if (sections.A.length > 0) {
    html += '<div class="section"><h2>Section A: Multiple Choice Questions (MCQ)</h2>'
    sections.A.forEach((q: any, idx: number) => {
      let questionText = ''
      if (q.questionId && typeof q.questionId === 'object') {
        questionText = q.questionId.questionText || ''
      } else if (questionMap && q.questionId) {
        const question = questionMap.get(q.questionId.toString())
        questionText = question?.questionText || ''
      }
      html += `<div class="question"><p><strong>Q${q.order}.</strong> ${questionText} (${q.marks} marks)</p></div>`
    })
    html += '</div>'
  }

  if (sections.B.length > 0) {
    html += '<div class="section"><h2>Section B: Short Answer Questions</h2>'
    sections.B.forEach((q: any, idx: number) => {
      let questionText = ''
      if (q.questionId && typeof q.questionId === 'object') {
        questionText = q.questionId.questionText || ''
      } else if (questionMap && q.questionId) {
        const question = questionMap.get(q.questionId.toString())
        questionText = question?.questionText || ''
      }
      html += `<div class="question"><p><strong>Q${q.order}.</strong> ${questionText} (${q.marks} marks)</p></div>`
    })
    html += '</div>'
  }

  if (sections.C.length > 0) {
    html += '<div class="section"><h2>Section C: Long Answer Questions</h2>'
    sections.C.forEach((q: any, idx: number) => {
      let questionText = ''
      if (q.questionId && typeof q.questionId === 'object') {
        questionText = q.questionId.questionText || ''
      } else if (questionMap && q.questionId) {
        const question = questionMap.get(q.questionId.toString())
        questionText = question?.questionText || ''
      }
      html += `<div class="question"><p><strong>Q${q.order}.</strong> ${questionText} (${q.marks} marks)</p></div>`
    })
    html += '</div>'
  }

  const subjectName = test.subjectId && typeof test.subjectId === 'object' ? test.subjectId.name : 'N/A'
  const testTitle = test.title || 'Test Preview'
  const testClass = test.class || ''
  const testDuration = test.duration || 90
  const testTotalMarks = test.totalMarks || test.questions.reduce((sum: number, q: any) => sum + q.marks, 0)
  const instructions = test.instructions || ''

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${testTitle}</title>
        <style>
          body { font-family: 'Times New Roman', serif; margin: 40px; line-height: 1.6; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 20px; }
          .header h1 { margin: 0; font-size: 24px; }
          .header p { margin: 10px 0; font-size: 14px; }
          .section { margin-bottom: 30px; page-break-inside: avoid; }
          .section h2 { font-size: 18px; margin-bottom: 15px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .question { margin-bottom: 15px; padding-left: 20px; }
          .question p { margin: 5px 0; }
          .instructions { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border: 1px solid #ddd; }
          @media print {
            body { margin: 20px; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${testTitle}</h1>
          <p>Subject: ${subjectName} | Class: ${testClass} | Duration: ${testDuration} minutes | Total Marks: ${testTotalMarks}</p>
        </div>
        ${instructions ? `<div class="instructions">${instructions}</div>` : ''}
        ${html}
      </body>
    </html>
  `
}

export default router

