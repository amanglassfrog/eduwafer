# QuestionDisplay Component - Usage Guide

## 🎯 Where to Access

### Demo Page
**URL:** http://localhost:5173/question-demo

This page demonstrates the QuestionDisplay component with:
- **MCQ question** with LaTeX math rendering
- **Numeric question** with tolerance
- Timer functionality
- Hints system
- Navigation controls
- Submit handling

## 📍 Where to Use This Component

### 1. **Practice Sessions**
Create a practice quiz page where students can attempt questions:
```typescript
// src/pages/Practice.tsx
import QuestionDisplay from '../components/QuestionDisplay'

function Practice() {
  return (
    <QuestionDisplay
      question={question}
      onSubmit={handleSubmit}
      showTimer={false}
      allowHints={true}
    />
  )
}
```

### 2. **Mock Tests**
Add it to a mock exam page with timer enabled:
```typescript
<QuestionDisplay
  question={question}
  onSubmit={handleSubmit}
  showTimer={true}
  allowHints={false}
  timeLimit={1800} // 30 minutes
  currentQuestion={current}
  totalQuestions={total}
  onNext={goToNext}
  onPrevious={goToPrevious}
/>
```

### 3. **Chapter Review**
Use in chapter-specific practice pages:
```typescript
// src/pages/ChapterPractice.tsx
function ChapterPractice({ chapterId }) {
  const questions = fetchQuestionsByChapter(chapterId)
  
  return questions.map(q => (
    <QuestionDisplay key={q._id} question={q} onSubmit={submitAnswer} />
  ))
}
```

### 4. **Admin Question Preview**
Use in admin dashboard to preview questions:
```typescript
// In AdminDashboard or QuestionManagement
function QuestionPreview({ question }) {
  return (
    <QuestionDisplay
      question={question}
      onSubmit={(answer) => console.log('Preview:', answer)}
      allowHints={true}
      showTimer={false}
    />
  )
}
```

### 5. **Student Answer Review**
Show questions with their submitted answers in review mode:
```typescript
function ReviewQuestion({ question, submittedAnswer }) {
  return (
    <QuestionDisplay
      question={question}
      onSubmit={() => {}} // No submission in review mode
      allowHints={false}
      showTimer={false}
    />
    // Display correct answer and solution
  )
}
```

## 🚀 Quick Start

### Step 1: Import the component
```typescript
import QuestionDisplay from './components/QuestionDisplay'
import type { Question, QuestionAnswer } from './types/question'
```

### Step 2: Prepare your question data
```typescript
const question: MCQQuestion = {
  _id: '1',
  topicId: 'topic1',
  type: 'mcq',
  questionText: 'What is $2+2$?',
  difficulty: 'easy',
  marks: 1,
  hints: ['It\'s a simple addition'],
  cbsePattern: 'Standard',
  solution: '4',
  correctAnswer: 'option-b',
  options: [
    { id: 'option-a', text: '3' },
    { id: 'option-b', text: '4' },
    { id: 'option-c', text: '5' },
    { id: 'option-d', text: '6' },
  ],
}
```

### Step 3: Use the component
```typescript
function MyPage() {
  const handleSubmit = async (answer: QuestionAnswer) => {
    console.log('Answer:', answer)
    // Send to your API
  }

  return (
    <QuestionDisplay
      question={question}
      onSubmit={handleSubmit}
      showTimer={true}
      allowHints={true}
    />
  )
}
```

## 🎨 Integration Points

### Option 1: Standalone Practice Page
Create: `src/pages/Practice.tsx`
```typescript
export default function Practice() {
  // Fetch questions from API
  // Display one question at a time
  // Handle submission
}
```

### Option 2: Test Mode
Create: `src/pages/Test.tsx`
```typescript
export default function Test() {
  // Timer enabled
  // No hints
  // Navigation between questions
  // Submit all at end
}
```

### Option 3: Learning Mode
Create: `src/pages/Learn.tsx`
```typescript
export default function Learn() {
  // Hints enabled
  // Show solution after attempt
  // No timer
  // Immediate feedback
}
```

## 📝 Example Use Cases

### Use Case 1: Quick Practice
- Navigate to: `/practice`
- Pick a topic
- Answer questions one by one
- See immediate feedback

### Use Case 2: Full Mock Test
- Navigate to: `/mock-test`
- Timer counts down from 3 hours
- Can't see hints
- Must submit all at once

### Use Case 3: AI Study Assistant
- Navigate to: `/ai-study`
- Get personalized questions
- AI provides hints
- Tracks weak areas

### Use Case 4: Chapter Revision
- Navigate to: `/chapters/{chapterId}/practice`
- Work through all questions
- Review mistakes
- Track progress

## 🔗 Routing Setup

Add routes to your `src/App.tsx`:

```typescript
<Route path="/practice" element={<Practice />} />
<Route path="/mock-test/:testId" element={<MockTest />} />
<Route path="/learn" element={<Learn />} />
<Route path="/chapters/:chapterId/practice" element={<ChapterPractice />} />
<Route path="/question-demo" element={<QuestionDemo />} />
```

## 🎓 Next Steps

1. **Visit the demo:** http://localhost:5173/question-demo
2. **See it in action:** All features are working with sample questions
3. **Integrate it:** Add to your practice/test pages
4. **Customize:** Modify styling or add features as needed

## 💡 Tips

- The component is fully responsive and works on mobile
- LaTeX rendering works with `$...$` syntax
- Timer auto-submits when time runs out
- Hints are shown progressively with visual feedback
- All question types are supported out of the box


