# Question Display Component Documentation

## Overview
A versatile React component for displaying and handling multiple types of questions with advanced features including LaTeX support, timers, hints, and more.

## Features

### ✅ Multiple Question Types
- **MCQ**: Single selection with radio buttons
- **Multiple Select**: Multiple selections with checkboxes
- **Subjective**: Text area with word count tracking
- **Numeric**: Number input with optional unit display and tolerance

### ✅ LaTeX Math Support
Uses KaTeX to render mathematical expressions inline:
```typescript
questionText: "What is the value of $x^2 + 2x + 1$?"
```

### ✅ Timer Functionality
- Countdown timer with visual warning when time is low
- Auto-submit when time runs out
- Customizable time limits

### ✅ Hint System
- Progressive hint revealing
- Point cost system ready for integration
- Visual feedback on available hints

### ✅ Image Support
- Multiple images per question
- Image support for question options
- Responsive image display

### ✅ Navigation & Control
- Previous/Next question navigation
- Mark for Review functionality
- Progress indicator
- Submit with loading state

### ✅ Responsive Design
- Mobile-friendly layout
- Touch-optimized controls
- Adapts to different screen sizes

## Props

```typescript
interface QuestionDisplayProps {
  question: Question                      // Required: Question object
  onSubmit: (answer: QuestionAnswer) => void  // Required: Callback when submitted
  showTimer?: boolean                     // Optional: Show countdown timer
  allowHints?: boolean                    // Optional: Enable hint button
  currentQuestion?: number                // Optional: Current question number
  totalQuestions?: number                 // Optional: Total questions count
  timeLimit?: number                      // Optional: Time limit in seconds
  onPrevious?: () => void                 // Optional: Previous button callback
  onNext?: () => void                     // Optional: Next button callback
  onMarkReview?: () => void               // Optional: Mark for review callback
  loading?: boolean                       // Optional: Loading state for submit
}
```

## Question Types

### MCQ Question
```typescript
const mcqQuestion: MCQQuestion = {
  _id: '1',
  topicId: 'topic1',
  type: 'mcq',
  questionText: 'What is the capital of France?',
  difficulty: 'medium',
  marks: 2,
  hints: ['It starts with P'],
  cbsePattern: 'Standard',
  solution: 'Paris',
  correctAnswer: 'option-b',
  options: [
    { id: 'option-a', text: 'London' },
    { id: 'option-b', text: 'Paris' },
    { id: 'option-c', text: 'Berlin' },
    { id: 'option-d', text: 'Madrid' },
  ],
}
```

### Multiple Select Question
```typescript
const multipleSelectQuestion: MultipleSelectQuestion = {
  _id: '2',
  topicId: 'topic1',
  type: 'multiple-select',
  questionText: 'Which are prime numbers?',
  difficulty: 'hard',
  marks: 3,
  hints: ['Prime numbers have exactly 2 divisors'],
  cbsePattern: 'Standard',
  solution: '2, 3, 5 are prime numbers',
  correctAnswers: ['option-a', 'option-b', 'option-d'],
  options: [
    { id: 'option-a', text: '2' },
    { id: 'option-b', text: '3' },
    { id: 'option-c', text: '4' },
    { id: 'option-d', text: '5' },
  ],
}
```

### Subjective Question
```typescript
const subjectiveQuestion: SubjectiveQuestion = {
  _id: '3',
  topicId: 'topic1',
  type: 'subjective',
  questionText: 'Explain the concept of photosynthesis.',
  difficulty: 'medium',
  marks: 5,
  hints: ['Think about sunlight and plants'],
  cbsePattern: 'Long Answer',
  solution: 'Photosynthesis is the process...',
  maxWords: 200,
  hasImage: '/path/to/diagram.png',
}
```

### Numeric Question
```typescript
const numericQuestion: NumericQuestion = {
  _id: '4',
  topicId: 'topic1',
  type: 'numeric',
  questionText: 'What is $2^3$?',
  difficulty: 'easy',
  marks: 1,
  hints: ['Calculate 2 × 2 × 2'],
  cbsePattern: 'Standard',
  solution: '8',
  correctAnswer: 8,
  tolerance: 0.1,
  unit: '',
}
```

## Answer Types

The component returns different answer types based on question type:

```typescript
// MCQ Answer
{
  questionId: string
  selectedOption: string
}

// Multiple Select Answer
{
  questionId: string
  selectedOptions: string[]
}

// Subjective Answer
{
  questionId: string
  text: string
  wordCount: number
}

// Numeric Answer
{
  questionId: string
  value: number
}
```

## Usage Example

```typescript
import QuestionDisplay from './components/QuestionDisplay'
import type { Question } from './types/question'

function TestPage() {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (answer: QuestionAnswer) => {
    setLoading(true)
    try {
      await submitAnswer(answer)
    } finally {
      setLoading(false)
    }
  }

  return (
    <QuestionDisplay
      question={question}
      onSubmit={handleSubmit}
      showTimer={true}
      allowHints={true}
      currentQuestion={1}
      totalQuestions={10}
      timeLimit={300}
      onNext={() => console.log('Next')}
      onPrevious={() => console.log('Previous')}
      onMarkReview={() => console.log('Marked')}
      loading={loading}
    />
  )
}
```

## Styling

The component uses Tailwind CSS with:
- Dark theme (slate-800, slate-900)
- Purple/blue gradient accents
- Responsive layouts
- Smooth animations via Framer Motion

## Dependencies

```json
{
  "katex": "^0.16.x",
  "react-katex": "^3.x",
  "framer-motion": "^11.x",
  "react-icons": "^5.x"
}
```

## Features Breakdown

### Timer
- Visual countdown with color change when < 60 seconds
- Auto-submission on timeout
- Configurable time limits

### Hints
- Progressive reveal system
- Visual indicator of hints used
- Easy to integrate with point deduction system

### Progress
- Animated progress bar
- Question counter
- Visual feedback

### Responsive
- Mobile-first design
- Touch-optimized buttons
- Adaptive image sizing

## Best Practices

1. Always provide `onSubmit` callback
2. Use `loading` state to prevent double submissions
3. Include `timeLimit` for timed assessments
4. Set appropriate `maxWords` for subjective questions
5. Provide meaningful hints in array format
Anti-patterns

1. Don't modify the question object directly
2. Don't use component without proper TypeScript types
3. Don't ignore the answer type checking
4. Don't skip the loading state

## Customization

The component uses Tailwind classes which can be easily customized. Key areas:
- Colors: Update gradient colors in className
- Spacing: Adjust padding/margin values
- Animations: Modify Framer Motion props

