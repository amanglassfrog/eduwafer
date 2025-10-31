# Achievement & Badge System Documentation

## Overview

The Achievement & Badge System recognizes and rewards student accomplishments through badges, achievements, and point bonuses. It features real-time detection, animated notifications, and visual progression tracking.

## Features

### 1. Achievement Categories

#### Learning Milestones
- **First Question** - Answered your first question (50 points, Common)
- **Century Club** - Solved 100 questions (500 points, Rare)
- **Chapter Master** - Completed all questions in a chapter (300 points, Rare)

#### Consistency
- **Week Warrior** - Maintained a 7-day streak (250 points, Rare)
- **Month Legend** - Maintained a 30-day streak (1000 points, Legendary)

#### Performance
- **Perfectionist** - Got 10 questions 100% correct in a row (400 points, Epic)
- **Speed Demon** - Answered 5 questions in under 30 seconds each (350 points, Epic)

#### Social
- **Helpful Hero** - Helped 10 peers (450 points, Epic)
- **Discussion Leader** - Posted 10 forum messages (300 points, Rare)

#### Exploration
- **Curious Cat** - Tried all question types (200 points, Rare)
- **Test Taker** - Completed 5 mock tests (600 points, Epic)

### 2. Rarity System

| Rarity      | Points Reward | Badge Color |
|-------------|---------------|-------------|
| Common      | 50-200        | Gray        |
| Rare        | 250-500       | Blue        |
| Epic        | 350-600       | Purple      |
| Legendary   | 1000+         | Gold        |

### 3. Real-Time Detection

Achievements are detected in real-time after specific actions:
- Question answered → Check questions_solved achievements
- Correct answer → Check perfect_streak achievements
- Streak updated → Check streak_days achievements
- Chapter completed → Check chapters_completed achievements

### 4. Progress Tracking

Each achievement tracks:
- Current progress towards target
- Completion percentage
- Locked vs unlocked status
- Earned date (when unlocked)

## Database Models

### Achievement
```typescript
{
  name: string
  description: string
  badgeIcon: string
  category: 'learning' | 'consistency' | 'performance' | 'social' | 'exploration'
  criteria: {
    type: string
    target: number
    currentValue?: number
  }
  pointsReward: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}
```

### UserAchievement
```typescript
{
  userId: ObjectId
  achievementId: ObjectId
  progress: number
  earnedAt?: Date
  notified: boolean
}
```

## API Endpoints

### Initialize Achievements
```http
POST /api/achievements/initialize
```

Creates all predefined achievements in the database.

### Check Achievements
```http
POST /api/achievements/check
Content-Type: application/json

{
  "userId": "string",
  "action": "question_answered",
  "metadata": {}
}
```

Returns newly earned achievements.

### Get User Achievements
```http
GET /api/achievements/user/:userId
```

Returns all achievements with user progress.

### Mark Achievement as Notified
```http
PUT /api/achievements/notify/:userId/:achievementId
```

Marks achievement notification as shown.

## React Components

### AchievementNotification
Animated popup shown when achievement is earned:
- Confetti animation
- Badge icon with glow effect
- Points reward display
- Auto-dismiss option

```tsx
<AchievementNotification
  achievement={achievement}
  isVisible={true}
  onClose={handleClose}
/>
```

### AchievementShowcase
Grid display of all achievements:
- Grouped by category
- Progress bars for locked achievements
- Earned badges highlighted
- Completion statistics

```tsx
<AchievementShowcase achievements={achievements} />
```

## React Hook

### useAchievements
Hook for managing achievement state and actions.

```tsx
const {
  loading,
  error,
  achievements,
  newAchievement,
  fetchAchievements,
  checkForAchievements,
  dismissAchievement,
} = useAchievements(userId)
```

## Integration Points

### Question Submission
Automatically checks for achievements after each answer:

```typescript
// In evaluation route
const achievementResult = await checkAchievements(
  userId,
  evaluationResult.isCorrect ? 'question_answered_correct' : 'question_answered',
  { questionId, chapterId, topicId, difficulty }
)
```

### Streak Updates
Checks consistency achievements when streak updates:

```typescript
await checkAchievements(userId, 'streak_updated', { currentStreak })
```

## Usage Examples

### Initialize Achievements
```typescript
await initializeAchievements()
```

### Check for Achievements
```typescript
const result = await checkForAchievements('question_answered', {
  questionId: '123',
  difficulty: 'medium',
})

if (result) {
  // Show notification
  setNewAchievement(result)
}
```

### Display Achievement Notification
```tsx
{newAchievement && (
  <AchievementNotification
    achievement={newAchievement}
    isVisible={true}
    onClose={() => setNewAchievement(null)}
  />
)}
```

## Animations

### Achievement Unlock
- Scale animation (0.5 → 1.0)
- Rotation animation (-180° → 0°)
- Opacity fade-in
- Confetti particles
- Glow pulse effect

### Progress Bar
- Width animation based on progress
- Smooth easing transition
- Color-coded by category

## Badge Icons

Icons from React Icons (Fa):
- FaCertificate - First Question
- FaTrophy - Century Club
- FaGraduationCap - Chapter Master
- FaFire - Week Warrior
- FaCrown - Month Legend
- FaStar - Perfectionist
- FaBolt - Speed Demon
- FaHandsHelping - Helpful Hero
- FaComments - Discussion Leader
- FaCat - Curious Cat
- FaFileAlt - Test Taker

## Notification System

### Trigger Points
1. Question answered correctly
2. Streak milestone reached
3. Chapter completed
4. Activity milestone achieved

### Notification Flow
1. Achievement detected in background
2. UserAchievement record created with `notified: false`
3. Frontend polls or receives achievement data
4. Notification component renders with animation
5. User dismisses notification
6. Achievement marked as `notified: true`

## Demo Page

Access the achievements demo at:
```
http://localhost:5173/achievements
```

Features:
- Initialize achievements button
- Achievement showcase with progress
- Test trigger buttons
- Real-time notifications
- Statistics overview

## Achievement Detection Logic

### Questions Solved
```typescript
const totalQuestions = await StudentAnswer.countDocuments({ userId })
```

### Streak Days
```typescript
const streak = await UserStreak.findOne({ userId })
return streak?.currentStreak || 0
```

### Perfect Streak
```typescript
const correctAnswers = await StudentAnswer.find({ userId, isCorrect: true })
  .sort({ submittedAt: -1 })
  .limit(target)
return correctAnswers.filter(a => a.isCorrect).length
```

### Question Types
```typescript
const questionTypes = await StudentAnswer.distinct('questionId', { userId })
const questions = await Question.find({ _id: { $in: questionTypes } })
const types = new Set(questions.map(q => q.type))
return types.size
```

## Performance Considerations

### Background Jobs
Achievement checking runs asynchronously:
- No blocking on main request flow
- Batched updates for efficiency
- Retry logic for failed checks

### Database Indexes
Optimized queries with indexes:
- userId + achievementId (unique)
- userId + earnedAt (descending)
- achievementId

### Caching
- Achievement definitions cached
- User progress cached with TTL
- Notification state persisted

## Future Enhancements

1. **Achievement Badges on Profile** - Display earned badges
2. **Achievement Leaderboards** - Compare with peers
3. **Custom Achievements** - User-defined goals
4. **Achievement Sharing** - Social media integration
5. **Achievement Collections** - Grouped by theme
6. **Time-Limited Achievements** - Seasonal challenges
7. **Achievement Rewards** - Unlock exclusive content
8. **Achievement Analytics** - Track earning patterns

## Testing

### Manual Testing
1. Initialize achievements
2. Answer questions to trigger "First Question"
3. Answer 100 questions to trigger "Century Club"
4. Maintain 7-day streak for "Week Warrior"
5. Get 10 correct in a row for "Perfectionist"

### Automated Testing
```typescript
// Test achievement detection
const result = await checkAchievements(userId, 'question_answered')
expect(result.newlyEarned).toContainEqual('First Question')
```

## License

MIT License - See LICENSE file for details

