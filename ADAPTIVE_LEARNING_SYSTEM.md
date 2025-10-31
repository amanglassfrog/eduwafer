# Adaptive Learning System Documentation

## Overview

The Adaptive Learning System is an AI-powered platform that personalizes the learning experience for each student. It uses diagnostic tests, performance tracking, spaced repetition, and dynamic study planning to optimize learning outcomes.

## Features

### 1. Diagnostic Test
- **Purpose**: Assess student's current knowledge level across all chapters
- **Process**:
  - Generates 15-20 questions covering all chapters
  - Mix of easy, medium, and hard questions
  - Calculates chapter-wise mastery level (0-100%)
  - Identifies weak areas (mastery < 50%)

### 2. Adaptive Question Selection
- **Algorithm**: Fetches user's recent performance (last 20 questions)
- **Logic**:
  - Calculates rolling accuracy
  - If accuracy > 80%: Increase difficulty
  - If accuracy < 50%: Decrease difficulty
  - Prioritizes weak topics (more questions from those areas)

### 3. Spaced Repetition
- **Implementation**: Uses Ebbinghaus forgetting curve
- **Intervals**: 1, 3, 7, 14, 30, 60, 90 days
- **Features**:
  - Tracks last studied date for each topic
  - Calculates optimal revision date
  - Sends reminders when revision is due
  - Boosts questions from topics due for revision

### 4. Study Plan Generator
- **Input**: Exam date, current mastery, available hours per day
- **Output**: Day-wise plan with topics to cover
- **Features**:
  - Dynamically adjusts based on progress
  - Prioritizes weak areas
  - Includes revision sessions
  - Tracks completion percentage

## Database Models

### UserPerformance
Tracks individual question attempts:
```typescript
{
  userId: ObjectId
  questionId: ObjectId
  chapterId: ObjectId
  topicId: ObjectId
  subjectId: ObjectId
  isCorrect: boolean
  marksObtained: number
  totalMarks: number
  difficulty: 'easy' | 'medium' | 'hard'
  responseTime: number
  attempts: number
  submittedAt: Date
}
```

### ChapterMastery
Tracks mastery level per chapter:
```typescript
{
  userId: ObjectId
  chapterId: ObjectId
  subjectId: ObjectId
  masteryLevel: number (0-100)
  totalQuestions: number
  correctAnswers: number
  lastStudiedAt: Date
  averageResponseTime: number
  difficultyBreakdown: {
    easy: { attempted, correct }
    medium: { attempted, correct }
    hard: { attempted, correct }
  }
}
```

### TopicRevision
Tracks spaced repetition:
```typescript
{
  userId: ObjectId
  topicId: ObjectId
  chapterId: ObjectId
  subjectId: ObjectId
  lastStudiedAt: Date
  nextRevisionDate: Date
  revisionCount: number
  masteryLevel: number (0-100)
  isDueForRevision: boolean
  ebbinghausCurve: {
    initialStrength: number
    decayRate: number
    intervals: number[]
  }
}
```

### StudyPlan
Stores generated study plans:
```typescript
{
  userId: ObjectId
  examDate: Date
  totalDays: number
  averageHoursPerDay: number
  currentDay: number
  progressPercentage: number
  dailyPlans: [{
    date: Date
    topics: ObjectId[]
    estimatedHours: number
    recommendedQuestions: number
    priority: 'high' | 'medium' | 'low'
    description: string
  }]
  weakAreas: ObjectId[]
  masteredAreas: ObjectId[]
  status: 'active' | 'completed' | 'paused'
}
```

## API Endpoints

### Diagnostic Test

#### Create Diagnostic Test
```http
POST /api/adaptive-learning/diagnostic/create
Content-Type: application/json

{
  "userId": "string",
  "subjectId": "string"
}
```

**Response**:
```json
{
  "success": true,
  "test": {
    "questions": [...],
    "totalQuestions": 15,
    "chapters": [...]
  }
}
```

#### Submit Diagnostic Test
```http
POST /api/adaptive-learning/diagnostic/submit
Content-Type: application/json

{
  "userId": "string",
  "results": [
    {
      "questionId": "string",
      "chapterId": "string",
      "topicId": "string",
      "subjectId": "string",
      "isCorrect": boolean,
      "marksObtained": number,
      "totalMarks": number,
      "difficulty": "string",
      "responseTime": number
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "masteryLevels": [
    {
      "chapterId": "string",
      "masteryLevel": 75,
      "totalQuestions": 5,
      "correctAnswers": 4
    }
  ],
  "weakAreas": ["chapterId1", "chapterId2"]
}
```

### Adaptive Questions

#### Get Adaptive Questions
```http
GET /api/adaptive-learning/questions/adaptive?userId={userId}&subjectId={subjectId}&count={count}
```

**Response**:
```json
{
  "success": true,
  "questions": [...],
  "recommendations": {
    "rollingAccuracy": 75,
    "targetDifficulty": "medium",
    "weakAreasCount": 3,
    "dueRevisionsCount": 2
  }
}
```

### Spaced Repetition

#### Update Revision Schedule
```http
POST /api/adaptive-learning/revision/update
Content-Type: application/json

{
  "userId": "string",
  "topicId": "string",
  "chapterId": "string",
  "subjectId": "string",
  "masteryLevel": number
}
```

#### Get Topics Due for Revision
```http
GET /api/adaptive-learning/revision/due?userId={userId}
```

**Response**:
```json
{
  "success": true,
  "topics": [...],
  "count": 5
}
```

### Study Plan

#### Generate Study Plan
```http
POST /api/adaptive-learning/study-plan/generate
Content-Type: application/json

{
  "userId": "string",
  "examDate": "2024-12-31",
  "availableHoursPerDay": 3,
  "subjectId": "string"
}
```

#### Get User Study Plan
```http
GET /api/adaptive-learning/study-plan?userId={userId}
```

#### Update Study Plan Progress
```http
PUT /api/adaptive-learning/study-plan/progress
Content-Type: application/json

{
  "userId": "string",
  "progressPercentage": 45
}
```

## React Hooks

### useDiagnosticTest
Hook for managing diagnostic tests:
```typescript
const {
  loading,
  error,
  test,
  masteryLevels,
  weakAreas,
  startTest,
  submitTest
} = useDiagnosticTest()
```

### useAdaptiveQuestions
Hook for fetching adaptive questions:
```typescript
const {
  loading,
  error,
  questions,
  recommendations,
  fetchQuestions
} = useAdaptiveQuestions()
```

### useSpacedRepetition
Hook for spaced repetition:
```typescript
const {
  loading,
  error,
  dueTopics,
  getDueTopics,
  updateRevision
} = useSpacedRepetition()
```

### useStudyPlan
Hook for study plan management:
```typescript
const {
  loading,
  error,
  studyPlan,
  generatePlan,
  fetchPlan,
  updateProgress
} = useStudyPlan()
```

## UI Components

### DiagnosticTest
Component for taking diagnostic tests:
```tsx
<DiagnosticTest
  userId="string"
  subjectId="string"
  onComplete={(weakAreas) => {
    // Handle completion
  }}
/>
```

### StudyPlan
Component for displaying and managing study plans:
```tsx
<StudyPlan
  userId="string"
  subjectId="string"
/>
```

## Algorithm Details

### Mastery Level Calculation
```typescript
masteryLevel = (obtainedMarks / totalMarks) * 100
```

### Adaptive Difficulty Selection
```typescript
if (rollingAccuracy > 80) {
  targetDifficulty = 'hard'
} else if (rollingAccuracy < 50) {
  targetDifficulty = 'easy'
} else {
  targetDifficulty = 'medium'
}
```

### Ebbinghaus Spaced Intervals
Intervals are: [1, 3, 7, 14, 30, 60, 90] days

The system automatically selects the next interval based on revision count.

### Weak Area Priority
Questions from chapters with mastery < 50% are given 60% weight in adaptive selection.

## Usage Example

### Complete Flow

1. **Start Diagnostic Test**:
```typescript
await startTest(userId, subjectId)
```

2. **Submit Answers**:
```typescript
await submitTest(userId, results)
```

3. **Generate Study Plan**:
```typescript
await generatePlan(userId, examDate, hoursPerDay, subjectId)
```

4. **Get Adaptive Questions**:
```typescript
await fetchQuestions(userId, subjectId, 10)
```

5. **Update Revision Schedule**:
```typescript
await updateRevision(userId, topicId, chapterId, subjectId, masteryLevel)
```

## Notes on PostgreSQL and Redis

The current implementation uses MongoDB. To migrate to PostgreSQL:

1. **Replace Mongoose models** with Sequelize or TypeORM
2. **Use PostgreSQL's JSONB** for nested objects like `difficultyBreakdown`
3. **Implement connection pooling** for better performance
4. **Use PostgreSQL's full-text search** for question matching

For Redis caching:

1. **Cache performance data** with TTL of 1 hour
2. **Cache mastery levels** with TTL of 30 minutes
3. **Cache adaptive questions** with TTL of 15 minutes
4. **Use Redis pub/sub** for real-time updates

## Future Enhancements

1. **AI-powered question generation** based on weak areas
2. **Social learning** with peer study groups
3. **Gamification** with points, badges, and leaderboards
4. **Voice-based answers** for language learning
5. **ML-based performance prediction** for exam readiness
6. **Integration with calendar apps** for study reminders
7. **Mobile app** with offline support

## Contributing

When adding new features:

1. Update relevant models in `server/models/`
2. Add service functions in `server/services/adaptiveLearningService.ts`
3. Create API endpoints in `server/routes/adaptiveLearning.ts`
4. Add frontend hooks in `src/hooks/useAdaptiveLearning.ts`
5. Create UI components in `src/components/`
6. Update this documentation

## License

MIT License - See LICENSE file for details

