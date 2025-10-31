# Leaderboard System Documentation

## Overview

The Leaderboard System provides competitive rankings across multiple categories, with real-time updates for top performers and cached data for better performance. It supports various leaderboard types and privacy options.

## Features

### 1. Leaderboard Types

#### Global Leaderboard
- All students across the platform
- Default view showing overall rankings
- Sorted by total points earned

#### Class-Based Leaderboard
- Filtered by class level (Class 10, Class 12)
- Separate rankings for each class
- Useful for class-specific competitions

#### Subject-Specific Leaderboard
- Top performers in specific subjects
- Filter by Mathematics, Physics, Chemistry, etc.
- Shows subject mastery rankings

#### School-Based Leaderboard
- Students from the same school
- Facilitates intra-school competition
- Requires schoolId parameter

#### Friends Leaderboard
- Personal circle rankings
- Shows comparison with friends
- Privacy-focused rankings

### 2. Ranking Criteria

**Primary Ranking**:
- Total points earned (highest priority)

**Secondary Metrics**:
- Questions solved
- Average accuracy percentage
- Current streak count
- Mock test scores

### 3. UI Components

#### Top 3 Cards
Special animated cards for podium positions:
- **1st Place**: Gold trophy badge, largest card
- **2nd Place**: Silver medal badge
- **3rd Place**: Bronze award badge
- Shows avatar, name, points, solved, accuracy, streak

#### Leaderboard Table
Comprehensive table for ranks 4-50:
- Rank badge (🥇🥈🥉 for top 3)
- User avatar and name
- Points with trophy icon
- Questions solved count
- Accuracy percentage (color-coded)
- Streak with fire icon
- User's row highlighted in purple

### 4. Update Frequency

- **Top 10**: Real-time updates
- **Others**: Cached for 5 minutes
- **Manual Refresh**: Available via cache clear endpoint

### 5. Privacy Options

- **Anonymous Mode**: Show only username
- **Opt-out**: Configurable in settings
- **Real Name**: Optional display

## Database Models

### UserPoints
```typescript
{
  userId: ObjectId
  totalPoints: number
  level: number
  lastActivityDate: Date
  transactions: Array<{
    action: string
    points: number
    timestamp: Date
  }>
}
```

### UserStreak
```typescript
{
  userId: ObjectId
  currentStreak: number
  longestStreak: number
  lastActiveDate: Date
}
```

### StudentAnswer
```typescript
{
  userId: ObjectId
  questionId: ObjectId
  isCorrect: boolean
  marksObtained: number
  submittedAt: Date
}
```

## API Endpoints

### Get Leaderboard
```http
GET /api/leaderboard?type=global&limit=50&offset=0
```

**Query Parameters**:
- `type`: global | class | subject | school | friends
- `limit`: Number of entries (default: 50)
- `offset`: Pagination offset (default: 0)
- `userId`: For friends leaderboard
- `class`: Class level (10 or 12)
- `subjectId`: Subject ID
- `schoolId`: School ID

**Response**:
```json
{
  "success": true,
  "leaderboard": [
    {
      "userId": "string",
      "userName": "string",
      "points": 1250,
      "questionsSolved": 85,
      "averageAccuracy": 78.5,
      "currentStreak": 5,
      "rank": 1
    }
  ],
  "total": 150,
  "cached": false
}
```

### Get User Rank
```http
GET /api/leaderboard/rank/:userId?type=global
```

**Response**:
```json
{
  "success": true,
  "rank": 42,
  "totalUsers": 150,
  "stats": {
    "points": 850,
    "questionsSolved": 45,
    "averageAccuracy": 72.3,
    "currentStreak": 3
  }
}
```

### Clear Cache
```http
POST /api/leaderboard/cache/clear
```

Clears the leaderboard cache for all types.

## React Components

### Top3Cards
Displays top 3 podium positions with special styling.

```tsx
<Top3Cards entries={top3Entries} />
```

**Props**:
- `entries`: Array of LeaderboardEntry (top 3)

### LeaderboardTable
Table display for ranks 4+.

```tsx
<LeaderboardTable 
  entries={restEntries} 
  currentUserId={userId}
  highlighted={true}
/>
```

**Props**:
- `entries`: Array of LeaderboardEntry
- `currentUserId`: ID of current user (for highlighting)
- `highlighted`: Whether to highlight user's row

## Usage Examples

### Fetch Global Leaderboard
```typescript
const result = await getGlobalLeaderboard(50)
if (result.success) {
  setLeaderboard(result.leaderboard)
}
```

### Fetch Class Leaderboard
```typescript
const result = await getClassLeaderboard('10', 50)
```

### Fetch Subject Leaderboard
```typescript
const result = await getSubjectLeaderboard('math', 50)
```

### Get User Rank
```typescript
const result = await getUserRank(userId, 'global')
if (result.success) {
  console.log(`Rank: ${result.rank} out of ${result.totalUsers}`)
}
```

## Caching Strategy

### In-Memory Cache
```typescript
const leaderboardCache: Map<string, {
  data: any[],
  timestamp: number
}> = new Map()
```

**Cache Key**: JSON stringified options
**TTL**: 5 minutes (300,000 ms)
**Invalidation**: Manual via clear endpoint

### Cache Benefits
- Reduced database queries
- Faster response times
- Lower server load
- Improved scalability

## Real-Time Updates

### Top 10 Priority
- Query fresh data for top 10
- Bypass cache for podium positions
- Ensure accurate top rankings

### Others
- Use cached data for ranks 11+
- Stale but acceptable for lower ranks
- Refresh every 5 minutes

## Privacy Implementation

### Anonymous Mode
```typescript
if (privacySettings.anonymous) {
  entry.userName = 'Anonymous ' + entry.rank
  delete entry.realName
}
```

### Opt-Out
```typescript
if (userSettings.hideFromLeaderboard) {
  // Exclude user from leaderboard
}
```

## Performance Considerations

### Database Indexes
- `userId` on UserPoints
- `totalPoints` descending on UserPoints
- `userId` on UserStreak
- `submittedAt` descending on StudentAnswer

### Query Optimization
- Limit to 50-100 entries per query
- Use aggregation pipelines
- Populate references efficiently
- Sort at database level

### Pagination
```typescript
const limit = 50
const offset = page * limit
const result = await getLeaderboard({ type, limit, offset })
```

## WebSocket Updates (Future)

```typescript
// Real-time updates for top 10
socket.on('leaderboard:update', (data) => {
  if (data.rank <= 10) {
    updateLeaderboardEntry(data)
  }
})
```

## Color Coding

### Rank Colors
- **1st**: Yellow (#FCD34D)
- **2nd**: Gray (#9CA3AF)
- **3rd**: Orange (#FB923C)
- **Others**: Gray

### Accuracy Colors
- **≥80%**: Green
- **60-79%**: Yellow
- **<60%**: Red

### User Highlight
- **Current User**: Purple background
- **Border**: Purple left border

## Statistics Display

### User Rank Card
- Rank number (bold, large)
- Total users count
- Points earned
- Average accuracy
- Streak count

### Leaderboard Stats
- Total participants
- Your position
- Points gap to next rank
- Completion percentage

## Future Enhancements

1. **Friends System** - Connect with friends
2. **Weekly Winners** - Weekly leaderboard reset
3. **Seasonal Competitions** - Time-limited leaderboards
4. **Rewards** - Prizes for top performers
5. **Badges** - Special badges for rankings
6. **Notifications** - Rank change alerts
7. **Export** - Download leaderboard as PDF
8. **Sharing** - Share rank on social media

## Testing

### Manual Testing
1. Access `/leaderboard`
2. Switch between leaderboard types
3. Check top 3 podium display
4. Verify user rank highlighting
5. Test pagination

### Automated Testing
```typescript
test('should fetch global leaderboard', async () => {
  const result = await getGlobalLeaderboard(50)
  expect(result.success).toBe(true)
  expect(result.leaderboard).toHaveLength(50)
})
```

## License

MIT License - See LICENSE file for details

