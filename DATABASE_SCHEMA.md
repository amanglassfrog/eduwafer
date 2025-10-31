# Database Schema Summary

## Overview
This document provides a high-level overview of the Eduwafer database schema with all entities and their relationships.

## Entity Relationship Diagram

```
User (1) ──┬── (1) StudentProfile
           ├── (1) UserPoints
           ├── (1) Subscription
           ├── (*) StudentAnswer
           └── (*) UserAchievement

Subject (1) ──┬── (*) Chapter

Chapter (1) ──┬── (*) Topic

Topic (1) ──┬── (*) Question

Question (1) ──┬── (*) StudentAnswer

Achievement (1) ──┬── (*) UserAchievement
```

## Models

### 1. User ✅
- Email/password authentication
- Role-based access control (student/admin)
- Password hashing via bcrypt

### 2. StudentProfile ✅
- Name, class, board, school, parent contact
- One-to-one with User
- Indexed by class and board for filtering

### 3. Subject ✅
- Core subjects (Math, Physics, Chemistry, Biology)
- Supports Class 10 and 12
- Indexed by class and board

### 4. Chapter ✅
- Chapters within subjects
- Includes difficulty level
- Chapter numbers for organization

### 5. Topic ✅
- Topics within chapters
- Estimated time for each topic
- Helps with study planning

### 6. Question ✅
- Practice questions
- Difficulty, marks, hints
- CBSE pattern alignment
- AI feedback support

### 7. StudentAnswer ✅
- Student responses and scoring
- AI-generated feedback
- Tracks submission timestamps

### 8. UserPoints ✅
- Gamification system
- Points, levels, streaks
- Leaderboard support

### 9. Achievement ✅
- Badge definitions
- Unlock criteria
- Points rewards

### 10. UserAchievement ✅
- Achievement tracking
- Timestamp logging
- Prevents duplicates

### 11. Subscription ✅
- Plan management
- Auto-renewal support
- Expiry tracking

## Key Features

### Indexes
All models include strategic indexes for:
- Fast lookups by foreign keys
- Efficient sorting and filtering
- Unique constraints
- Performance optimization

### Constraints
- Unique email addresses
- One profile per user
- One subscription per user
- One achievement unlock per user

### Relationships
- Proper foreign key references
- Cascade-ready structure
- Populate-friendly design
- Type-safe with TypeScript

## Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Create Indexes
```bash
npm run create-indexes
```

### 3. Seed Sample Data
```bash
npm run seed
```

## Usage Example

```typescript
import { Subject, Chapter, Question } from './models'
import User from './models/User'

// Find subjects for Class 10
const subjects = await Subject.find({ class: 10 })

// Find chapters with topics
const chapter = await Chapter.findOne({ title: 'Real Numbers' })
  .populate('subjectId')

// Find questions by difficulty
const hardQuestions = await Question.find({ difficulty: 'hard' })
```

## Next Steps

1. ✅ Schema definition complete
2. ✅ Relationships established
3. ✅ Indexes configured
4. ✅ Constraints added
5. ✅ Documentation created
6. ⏭️ API routes for CRUD operations
7. ⏭️ Business logic implementation
8. ⏭️ Validation middleware
9. ⏭️ Testing

## Notes

- All models use Mongoose with TypeScript
- Timestamps are auto-managed
- Password hashing is automatic
- Indexes are created via script
- Sample data available via seed script
- Type-safe throughout with interfaces

