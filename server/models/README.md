# Database Schema Documentation

## Overview
This directory contains all MongoDB schemas for the Eduwafer platform. All models use Mongoose with TypeScript.

## Models

### 1. User (`User.ts`)
**Purpose**: Core user authentication and authorization

**Fields**:
- `email` (string, required, unique): User's email address
- `password` (string, required): Hashed password (min 6 chars)
- `role` (enum: 'student' | 'admin', default: 'student'): User role
- `createdAt` (Date): Account creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- Email (unique)
- Role

**Relationships**:
- One-to-One: StudentProfile, UserPoints, Subscription
- One-to-Many: StudentAnswer, UserAchievement

---

### 2. StudentProfile (`StudentProfile.ts`)
**Purpose**: Detailed student information

**Fields**:
- `userId` (ObjectId, ref: User, unique): Reference to User
- `name` (string, required): Student's full name
- `class` (number, enum: 10|12): Class grade
- `board` (string, default: 'CBSE'): Education board
- `schoolId` (string, optional): School identifier
- `parentContact` (string, required): Parent contact information
- `createdAt` (Date): Profile creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- userId (unique)
- class + board

**Relationships**:
- Belongs to: User

---

### 3. Subject (`Subject.ts`)
**Purpose**: Academic subjects for different classes and boards

**Fields**:
- `name` (string, required): Subject name (e.g., 'Mathematics', 'Physics')
- `class` (number, enum: 10|12): Class grade
- `board` (string, default: 'CBSE'): Education board
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- class + board
- name + class (unique)

**Relationships**:
- One-to-Many: Chapter

---

### 4. Chapter (`Chapter.ts`)
**Purpose**: Chapters within subjects

**Fields**:
- `subjectId` (ObjectId, ref: Subject, required): Reference to Subject
- `chapterNumber` (number, required): Chapter sequence number
- `title` (string, required): Chapter title
- `difficulty` (enum: 'easy' | 'medium' | 'hard', default: 'medium'): Difficulty level
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- subjectId + chapterNumber (unique)
- subjectId

**Relationships**:
- Belongs to: Subject
- One-to-Many: Topic

---

### 5. Topic (`Topic.ts`)
**Purpose**: Individual topics within chapters

**Fields**:
- `chapterId` (ObjectId, ref: Chapter, required): Reference to Chapter
- `title` (string, required): Topic title
- `estimatedTime` (number, required, min: 1): Estimated time in minutes
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- chapterId

**Relationships**:
- Belongs to: Chapter
- One-to-Many: Question

---

### 6. Question (`Question.ts`)
**Purpose**: Practice questions for topics

**Fields**:
- `topicId` (ObjectId, ref: Topic, required): Reference to Topic
- `questionText` (string, required): Question content
- `difficulty` (enum: 'easy' | 'medium' | 'hard', required): Difficulty level
- `marks` (number, required, min: 1): Marks allocated
- `solution` (string, required): Answer solution
- `hints` (array of strings, default: []): List of hints
- `cbsePattern` (string, required): CBSE exam pattern
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- topicId + difficulty
- topicId
- difficulty

**Relationships**:
- Belongs to: Topic
- One-to-Many: StudentAnswer

---

### 7. StudentAnswer (`StudentAnswer.ts`)
**Purpose**: Student responses to questions

**Fields**:
- `userId` (ObjectId, ref: User, required): Reference to User
- `questionId` (ObjectId, ref: Question, required): Reference to Question
- `answerText` (string, required): Student's answer
- `isCorrect` (boolean, required): Whether answer is correct
- `marksObtained` (number, required, min: 0): Marks scored
- `aiFeedback` (string, default: ''): AI-generated feedback
- `submittedAt` (Date, default: Date.now): Submission timestamp
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- userId + submittedAt (desc)
- questionId
- userId + questionId

**Relationships**:
- Belongs to: User, Question

---

### 8. UserPoints (`UserPoints.ts`)
**Purpose**: Gamification and reward system

**Fields**:
- `userId` (ObjectId, ref: User, required, unique): Reference to User
- `totalPoints` (number, default: 0, min: 0): Total points earned
- `level` (number, default: 1, min: 1): User level
- `currentStreak` (number, default: 0, min: 0): Current study streak (days)
- `longestStreak` (number, default: 0, min: 0): Longest streak achieved
- `lastActivityDate` (Date, default: Date.now): Last activity date
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- userId (unique)
- totalPoints (desc)

**Relationships**:
- Belongs to: User

---

### 9. Achievement (`Achievement.ts`)
**Purpose**: Achievement definitions and rewards

**Fields**:
- `name` (string, required, unique): Achievement name
- `description` (string, required): Achievement description
- `badgeIcon` (string, required): Badge icon (emoji or URL)
- `criteria` (string, required): Unlock criteria
- `pointsReward` (number, required, min: 0): Points reward
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- name (unique)

**Relationships**:
- One-to-Many: UserAchievement

---

### 10. UserAchievement (`UserAchievement.ts`)
**Purpose**: Track user achievement unlocks

**Fields**:
- `userId` (ObjectId, ref: User, required): Reference to User
- `achievementId` (ObjectId, ref: Achievement, required): Reference to Achievement
- `earnedAt` (Date, default: Date.now): Timestamp when earned
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- userId + earnedAt (desc)
- achievementId
- userId + achievementId (unique)

**Relationships**:
- Belongs to: User, Achievement

---

### 11. Subscription (`Subscription.ts`)
**Purpose**: User subscription plans

**Fields**:
- `userId` (ObjectId, ref: User, required, unique): Reference to User
- `planType` (enum: 'free' | 'basic' | 'premium' | 'pro', default: 'free'): Subscription plan
- `startDate` (Date, default: Date.now): Subscription start date
- `endDate` (Date, required): Subscription end date
- `autoRenew` (boolean, default: false): Auto-renewal flag
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Indexes**:
- userId (unique)
- endDate
- planType

**Relationships**:
- Belongs to: User

---

## Usage

### Creating Indexes
```bash
cd server
npm run create-indexes
```

### Seeding Sample Data
```bash
cd server
npm run seed
```

### Importing Models
```typescript
import { Subject, Chapter, Topic, Question } from './models'
```

## Notes
- All timestamps are automatically managed by Mongoose
- Password hashing is handled automatically in the User model
- All foreign key references use `Schema.Types.ObjectId` with proper refs
- Indexes are designed for common query patterns
- Unique constraints prevent data duplication where necessary

