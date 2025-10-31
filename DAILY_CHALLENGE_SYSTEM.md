# Daily Challenge System Documentation

## Overview

The Daily Challenge System boosts student engagement through daily challenges with point rewards, streak tracking, and progress visualization. It automatically generates new challenges each day using cron jobs.

## Features

### 1. Challenge Generation

**Cron Job Schedule**: Midnight every day (`0 0 * * *`)

**Challenge Composition**:
- 5 questions total
- 2 easy questions
- 2 medium questions
- 1 hard question
- Fallback to any 5 questions if insufficient difficulty-specific questions

**Points Reward**:
- Easy: 20 points each
- Medium: 30 points each
- Hard: 40 points each
- Total: 100-200 points per challenge

### 2. Challenge UI

**Display Features**:
- Daily challenge card on dashboard
- Countdown timer (24 hours)
- Progress bar (5 questions)
- Completion status indicator
- Points reward preview
- Minimum accuracy requirement (60%)

**Completion**:
- User must answer all 5 questions
- Minimum 60% accuracy required
- Points awarded automatically on completion
- Completion celebration animation

### 3. Completion Logic

**Requirements**:
- Answer all 5 questions
- Achieve ≥60% accuracy
- Complete within 24 hours

**Rewards**:
- Points: 100-200 based on difficulty
- Streak bonus: Track consecutive days
- 7-day streak bonus: +100 points

**Tracking**:
- User's challenge progress stored
- Completion timestamp recorded
- Accuracy percentage calculated
- Points earned tracked

### 4. Challenge History

**Calendar View**:
- 30-day history display
- Green boxes for completed challenges
- Gray boxes for missed challenges
- Today's challenge highlighted in purple
- Points earned shown on each day

**Stats Display**:
- Completed challenges count
- Completion rate percentage
- Total rewards earned
- Current streak count

**List View**:
- Recent 10 challenges
- Completion status
- Accuracy percentage
- Points earned

## Database Models

### DailyChallenge
```typescript
{
  date: Date (unique, indexed)
  questions: ObjectId[] (5 questions)
  pointsReward: number (100-200)
  minimumAccuracy: number (default: 60)
  description: string
  status: 'active' | 'completed' | 'expired'
}
```

### UserChallenge
```typescript
{
  userId: ObjectId
  challengeId: ObjectId
  completedAt?: Date
  accuracy: number (0-100)
  pointsEarned: number
  answers: [{
    questionId: ObjectId
    isCorrect: boolean
    submittedAt: Date
  }]
}
```

## API Endpoints

### Generate Daily Challenge (Manual)
```http
POST /api/challenges/generate
```

**Response**:
```json
{
  "success": true,
  "challenge": {
    "_id": "string",
    "date": "2024-01-15",
    "questions": [...],
    "pointsReward": 150,
    "minimumAccuracy": 60
  }
}
```

### Get Today's Challenge
```http
GET /api/challenges/today
```

**Response**:
```json
{
  "success": true,
  "challenge": {
    "_id": "string",
    "date": "2024-01-15",
    "questions": [...],
    "pointsReward": 150,
    "minimumAccuracy": 60,
    "description": "Complete all 5 questions to earn 150 points!"
  }
}
```

### Get User Progress
```http
GET /api/challenges/progress/:userId/:challengeId
```

### Submit Challenge Answer
```http
POST /api/challenges/answer
Content-Type: application/json

{
  "userId": "string",
  "challengeId": "string",
  "questionId": "string",
  "isCorrect": boolean
}
```

### Complete Challenge
```http
POST /api/challenges/complete
Content-Type: application/json

{
  "userId": "string",
  "challengeId": "string"
}
```

**Response**:
```json
{
  "success": true,
  "accuracy": 80,
  "pointsEarned": 150
}
```

### Get Challenge History
```http
GET /api/challenges/history/:userId?days=30
```

**Response**:
```json
{
  "success": true,
  "history": [
    {
      "date": "2024-01-15",
      "pointsReward": 150,
      "completed": true,
      "accuracy": 80,
      "pointsEarned": 150
    }
  ]
}
```

### Get Challenge Streak
```http
GET /api/challenges/streak/:userId
```

**Response**:
```json
{
  "success": true,
  "streak": 5,
  "longestStreak": 7
}
```

## React Components

### DailyChallenge
Main challenge component with timer and questions.

```tsx
<DailyChallenge
  challenge={challenge}
  userId={userId}
  onComplete={handleComplete}
/>
```

**Props**:
- `challenge`: Today's challenge object
- `userId`: Current user ID
- `onComplete`: Callback when challenge completed

### ChallengeHistory
Calendar and list view of challenge history.

```tsx
<ChallengeHistory history={history} />
```

**Props**:
- `history`: Array of challenge history items

## Cron Job Implementation

### Schedule Setup
```typescript
import cron from 'node-cron'
import { generateDailyChallenge } from './services/challengeService'

// Run at midnight every day
cron.schedule('0 0 * * *', async () => {
  console.log('Generating daily challenge...')
  const result = await generateDailyChallenge()
  if (result.success) {
    console.log('Daily challenge generated successfully')
  }
})
```

### Cron Expression
- `0 0 * * *` - Midnight every day
- Format: `minute hour day month weekday`

## Usage Examples

### Fetch Today's Challenge
```typescript
const result = await getTodayChallenge()
if (result.success && result.challenge) {
  setChallenge(result.challenge)
}
```

### Complete Challenge
```typescript
const result = await completeChallenge(userId, challengeId)
if (result.success) {
  console.log(`Accuracy: ${result.accuracy}%`)
  console.log(`Points earned: ${result.pointsEarned}`)
}
```

### Get Challenge History
```typescript
const result = await getChallengeHistory(userId, 30)
if (result.success) {
  setHistory(result.history)
}
```

## Completion Flow

1. **Answer Questions**: User answers all 5 questions
2. **Calculate Accuracy**: Check correct answers
3. **Validate Accuracy**: Ensure ≥60% accuracy
4. **Award Points**: Grant challenge points
5. **Track Streak**: Update challenge streak
6. **Check Bonus**: Award 7-day streak bonus if applicable
7. **Update UI**: Show completion celebration

## Streak Tracking

### How It Works
- Track consecutive challenge completions
- Reset if user misses a day
- Bonus rewards for milestones

### Milestones
- **3-day streak**: Recognition badge
- **7-day streak**: +100 bonus points
- **30-day streak**: Special achievement

## Points Calculation

### Base Points
```typescript
Easy question: 20 points
Medium question: 30 points
Hard question: 40 points
Total: 100-200 points
```

### Bonus Points
- 7-day streak: +100 points
- First challenge: +50 points
- Perfect score (100%): +50 points

## UI Features

### Countdown Timer
- Real-time countdown to next challenge
- Formats: HH:MM:SS
- Updates every second
- Visual urgency indicator

### Progress Bar
- Shows question progress (1/5, 2/5, etc.)
- Animated transitions
- Color-coded by progress

### Completion Screen
- Success animation
- Accuracy display
- Points earned summary
- Next challenge preview

## Privacy & Security

### Data Protection
- User progress encrypted
- Challenge answers stored securely
- No sharing of individual responses

### Rate Limiting
- Maximum 1 completion per day
- Answer submission throttling
- Challenge generation limits

## Performance Optimization

### Caching
- Challenge data cached for 5 minutes
- Reduce database queries
- Faster page loads

### Database Indexes
- `date` index on DailyChallenge
- `userId` + `challengeId` compound index
- `completedAt` descending index

## Future Enhancements

1. **Difficulty Levels** - Easy/Medium/Hard challenges
2. **Time Challenges** - Speed-based challenges
3. **Team Challenges** - Collaborative challenges
4. **Subject-Specific** - Challenges by subject
5. **Seasonal Themes** - Holiday challenges
6. **Achievement Unlocks** - Special badges
7. **Leaderboard** - Challenge rankings
8. **Rewards Shop** - Spend challenge points

## Testing

### Manual Testing
1. Generate challenge manually
2. Answer all questions
3. Verify completion
4. Check points awarded
5. View history

### Automated Testing
```typescript
test('should generate daily challenge', async () => {
  const result = await generateDailyChallenge()
  expect(result.success).toBe(true)
  expect(result.challenge.questions).toHaveLength(5)
})
```

## License

MIT License - See LICENSE file for details

