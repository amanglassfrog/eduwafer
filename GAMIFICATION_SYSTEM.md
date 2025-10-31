# Gamification System Documentation

## Overview

The Gamification System adds game-like elements to the learning platform, motivating students through points, levels, streaks, and coins. It uses real-time updates and optimistic UI rendering for a smooth user experience.

## Features

### 1. Point Earning Actions

#### Answer-Based Points
- **Correct Easy Answer**: 10 points × 1.0 = **10 points**
- **Correct Medium Answer**: 10 points × 1.5 = **15 points**
- **Correct Hard Answer**: 10 points × 2.0 = **20 points**

#### Other Actions
- **Complete Chapter**: 100 points
- **Daily Login**: 5 points (for answering ≥5 questions or studying ≥15 minutes)
- **7-Day Streak Bonus**: 50 points
- **Mock Test Completion**: 200 points
- **Help Peer (Forum)**: 20 points

### 2. Level System

| Level | Name    | Points Range | Badge Icon |
|-------|---------|--------------|------------|
| 1     | Beginner | 0-500        | Medal      |
| 2     | Learner  | 501-1500     | Graduation Cap |
| 3     | Scholar  | 1501-3500    | Award      |
| 4     | Expert   | 3501-7000    | Star       |
| 5     | Master   | 7000+        | Crown      |

Each level includes:
- Progress bar showing percentage to next level
- Visual badge with animated glow effect
- Level name display

### 3. Daily Streak Tracking

**Streak Activation**:
- User becomes "active" by answering ≥5 questions OR studying ≥15 minutes
- Streak continues if user is active on consecutive days
- Streak breaks if user misses a day

**Streak Features**:
- Visual flame icon with animation
- Current streak counter
- Longest streak record
- Fire streak animation effect

**Streak Freeze**:
- Cost: 5 coins
- Allows maintaining streak during inactive days
- Prevents streak loss when unable to study

### 4. Coin Economy

**Earning Coins**:
- 1 coin per 50 points earned
- Accumulates automatically with point awards

**Spending Coins**:
- **Unlock Hints**: 2 coins
- **Freeze Streak**: 5 coins
- **Avatar Customization**: 10 coins

## Database Models

### UserPoints
```typescript
{
  userId: ObjectId
  totalPoints: number
  level: number (1-5)
  lastActivityDate: Date
  transactions: [{
    action: string
    points: number
    timestamp: Date
  }]
}
```

### UserStreak
```typescript
{
  userId: ObjectId
  currentStreak: number
  longestStreak: number
  lastActiveDate: Date
  freezeCoinsUsed: number
  streakStartDate: Date
}
```

### UserCoins
```typescript
{
  userId: ObjectId
  balance: number
  totalEarned: number
  totalSpent: number
  transactions: [{
    type: 'earn' | 'spend'
    amount: number
    reason: string
    timestamp: Date
  }]
}
```

## API Endpoints

### Get User Stats
```http
GET /api/gamification/stats/:userId
```

**Response**:
```json
{
  "success": true,
  "stats": {
    "points": 1250,
    "level": 2,
    "levelName": "Learner",
    "progress": 65,
    "streak": 5,
    "longestStreak": 7,
    "coins": 25
  }
}
```

### Award Points
```http
POST /api/gamification/points/award
Content-Type: application/json

{
  "userId": "string",
  "action": "Correct answer (medium)",
  "points": 15,
  "metadata": {}
}
```

### Award Coins
```http
POST /api/gamification/coins/award
Content-Type: application/json

{
  "userId": "string",
  "reason": "Points earned (150 points)",
  "amount": 3
}
```

### Spend Coins
```http
POST /api/gamification/coins/spend
Content-Type: application/json

{
  "userId": "string",
  "reason": "Unlock hint",
  "amount": 2
}
```

### Track Streak
```http
POST /api/gamification/streak/track
Content-Type: application/json

{
  "userId": "string",
  "activityMinutes": 20,
  "questionsAttempted": 8
}
```

### Freeze Streak
```http
POST /api/gamification/streak/freeze
Content-Type: application/json

{
  "userId": "string"
}
```

## React Components

### PointsDisplay
Displays points and coins with animated counting and gain animations.

```tsx
<PointsDisplay 
  points={1250} 
  coins={25} 
  showAnimation={true} 
/>
```

### LevelBadge
Shows level badge with progress bar and animated glow effect.

```tsx
<LevelBadge 
  level={2} 
  levelName="Learner" 
  progress={65} 
  showProgressBar={true} 
/>
```

### StreakCounter
Displays current streak with freeze option.

```tsx
<StreakCounter 
  currentStreak={5} 
  longestStreak={7} 
  canFreeze={true}
  onFreeze={handleFreezeStreak}
/>
```

## React Hook

### useGamification
Hook for managing gamification state and actions.

```tsx
const {
  loading,
  error,
  stats,
  fetchStats,
  awardPointsToUser,
  trackUserStreak,
  freezeUserStreak,
  spendUserCoins,
} = useGamification(userId)
```

**Methods**:
- `fetchStats()` - Refresh gamification stats
- `awardPointsToUser(action, points, metadata)` - Award points
- `trackUserStreak(activityMinutes, questionsAttempted)` - Track daily activity
- `freezeUserStreak()` - Freeze streak (costs 5 coins)
- `spendUserCoins(reason, amount)` - Spend coins

## Integration Points

### Question Submission
Automatically awards points when user answers correctly:

```typescript
// In evaluation route
if (evaluationResult.isCorrect) {
  const points = calculateAnswerPoints(question.difficulty)
  await awardPoints(userId, `Correct answer (${question.difficulty})`, points)
}

// Track streak
await trackStreak(userId, 0, 1)
```

### Daily Activity Tracking
Called when user completes study session:

```typescript
await trackUserStreak(activityMinutes, questionsAttempted)
```

## Usage Examples

### Award Points for Correct Answer
```typescript
const handleCorrectAnswer = async (difficulty: 'easy' | 'medium' | 'hard') => {
  const points = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20
  await awardPointsToUser(`Correct ${difficulty} answer`, points)
}
```

### Freeze Streak
```typescript
const handleFreezeStreak = async () => {
  const result = await freezeUserStreak()
  if (result.success) {
    alert('Streak frozen! You now have ' + result.balance + ' coins remaining.')
  } else {
    alert('Failed to freeze streak: ' + result.error)
  }
}
```

### Spend Coins
```typescript
const handleUnlockHint = async () => {
  const result = await spendUserCoins('Unlock hint', 2)
  if (result.success) {
    // Unlock hint
  } else {
    alert('Insufficient coins')
  }
}
```

## Demo Page

Access the gamification demo at:
```
http://localhost:5173/gamification
```

Features:
- Interactive point earning buttons
- Real-time stats display
- Streak tracking demonstration
- Level system showcase

## Future Enhancements

1. **Leaderboards** - Global and friend leaderboards
2. **Achievements** - Badge collection system
3. **Challenges** - Weekly and monthly challenges
4. **Social Features** - Share achievements on social media
5. **Rewards Shop** - Spend coins on premium features
6. **Themes** - Unlock UI themes with coins
7. **Custom Avatars** - Personalized avatars
8. **Notification System** - Streak reminders and achievements

## Technical Notes

### Optimistic Updates
The hook uses optimistic updates for instant UI feedback:
- Points animate counting up
- Level updates immediately
- Coins increment smoothly

### Performance
- Efficient database queries with indexes
- Cached stats with React hooks
- Minimal API calls

### Accessibility
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support

## License

MIT License - See LICENSE file for details

