# How to Add Questions for Daily Challenges

## Overview

Daily challenges automatically pull questions from your question bank. You need to add questions to the database first, then they'll be available for daily challenge generation.

## Methods to Add Questions

### Method 1: Using Admin Panel (Recommended)

1. **Access Admin Panel**:
   - Navigate to: `http://localhost:5173/admin`
   - Login with admin credentials

2. **Go to Questions Section**:
   - Click on "Questions" in the sidebar
   - You'll see the Question Management interface

3. **Add New Question**:
   - Click "Add Question" button
   - Fill in the form:
     - **Question Type**: Select MCQ, Multiple Select, Numeric, or Subjective
     - **Difficulty**: Choose Easy, Medium, or Hard
     - **Question Text**: Enter your question (use `$` for LaTeX: `$x^2 + 2x + 1$`)
     - **Options**: For MCQ/Multiple Select, add 4 options
     - **Correct Answer**: 
       - For MCQ: `option-a`, `option-b`, etc.
       - For Numeric: Enter the number
       - For Multiple Select: Use array format
     - **Solution**: Explain the solution
     - **Marks**: Points awarded (typically 1-5)
   - Click "Save Question"

4. **Example Questions**:

**MCQ Example**:
```
Question Type: MCQ
Difficulty: Medium
Question Text: What is the value of $x^2 + 2x + 1$ when $x = 3$?
Options:
  - Option A: 12
  - Option B: 16
  - Option C: 20
  - Option D: 24
Correct Answer: option-b
Solution: Substituting x = 3: (3)² + 2(3) + 1 = 9 + 6 + 1 = 16
Marks: 2
```

**Numeric Example**:
```
Question Type: Numeric
Difficulty: Easy
Question Text: If the area of a square is $s^2$ and $s = 5$, what is the area?
Correct Answer: 25
Solution: Area = 5² = 25
Marks: 1
```

### Method 2: Using API Directly

#### Create Question
```bash
curl -X POST http://localhost:3000/api/subjects/questions \
  -H "Content-Type: application/json" \
  -d '{
    "topicId": "507f1f77bcf86cd799439023",
    "type": "mcq",
    "questionText": "What is 2 + 2?",
    "difficulty": "easy",
    "marks": 1,
    "solution": "2 + 2 = 4",
    "hints": ["Add the numbers"],
    "cbsePattern": "Standard",
    "correctAnswer": "option-b",
    "options": [
      {"id": "option-a", "text": "3"},
      {"id": "option-b", "text": "4"},
      {"id": "option-c", "text": "5"},
      {"id": "option-d", "text": "6"}
    ]
  }'
```

### Method 3: Using Seed Script

Create a seed script to add multiple questions at once:

```typescript
// server/scripts/seedQuestions.ts
import mongoose from 'mongoose'
import { Question } from '../models'

const seedQuestions = async () => {
  const questions = [
    {
      topicId: new mongoose.Types.ObjectId('507f1f77bcf86cd799439023'),
      type: 'mcq',
      questionText: 'What is the value of $x^2 + 2x + 1$ when $x = 3$?',
      difficulty: 'medium',
      marks: 2,
      solution: 'Substituting x = 3: (3)² + 2(3) + 1 = 9 + 6 + 1 = 16',
      hints: ['Try substituting x = 3', 'Calculate step by step'],
      cbsePattern: 'Standard',
      correctAnswer: 'option-b',
      options: [
        { id: 'option-a', text: '12' },
        { id: 'option-b', text: '16' },
        { id: 'option-c', text: '20' },
        { id: 'option-d', text: '24' },
      ],
    },
    // Add more questions...
  ]

  for (const question of questions) {
    await Question.create(question)
  }

  console.log('Questions seeded successfully')
}
```

Run the seed script:
```bash
cd server
npm run seed:questions
```

## Daily Challenge Generation

Once you have questions in the database:

1. **Automatic Generation**:
   - Cron job runs at midnight daily
   - Selects 2 easy, 2 medium, 1 hard question
   - Creates new challenge automatically

2. **Manual Generation**:
   - Visit `/api/challenges/generate` endpoint
   - Or trigger from admin panel

3. **View Today's Challenge**:
   - Visit: `http://localhost:5173/challenges`
   - Questions will be pulled from your database

## Question Requirements

### Minimum Fields Required:
- `topicId`: Reference to a topic
- `type`: mcq | multiple-select | subjective | numeric
- `questionText`: The question text
- `difficulty`: easy | medium | hard
- `marks`: Points awarded (number)
- `solution`: Explanation of solution
- `cbsePattern`: Usually "Standard"
- `correctAnswer`: The correct answer

### Optional Fields:
- `options`: For MCQ/Multiple Select questions
- `hints`: Array of hint strings
- `images`: Array of image URLs
- `tolerance`: For numeric questions
- `unit`: For numeric questions
- `maxWords`: For subjective questions

## Quick Start Guide

1. **Add First Question**:
   ```
   Admin Panel → Questions → Add Question
   ```

2. **Fill Required Fields**:
   - Type: MCQ
   - Difficulty: Easy
   - Question: "What is 1 + 1?"
   - Options: A) 1, B) 2, C) 3, D) 4
   - Correct Answer: option-b
   - Solution: "1 + 1 = 2"
   - Marks: 1

3. **Add More Questions**:
   - Repeat for at least 5 questions
   - Mix easy, medium, and hard
   - Ensure questions are interesting

4. **Test Challenge**:
   - Visit `/challenges` page
   - Should see today's challenge
   - Questions pulled from your database

## Troubleshooting

### No Questions in Challenge?
- Check if questions exist in database
- Verify questions have correct difficulty levels
- Ensure at least 5 questions are available

### Challenge Not Generating?
- Check cron job is running
- Verify server logs for errors
- Manually trigger generation

### Questions Not Displaying?
- Check browser console for errors
- Verify API endpoints are working
- Ensure questions have all required fields

## Best Practices

1. **Add Variety**: Mix different question types
2. **Balance Difficulty**: Include easy, medium, and hard
3. **Quality Content**: Write clear, engaging questions
4. **Add Hints**: Help students learn
5. **Provide Solutions**: Explain the reasoning
6. **Regular Updates**: Add new questions regularly

## Example Question Bank

For a complete working system, add at least:
- 10 easy questions
- 10 medium questions
- 10 hard questions
- Mix of MCQ, Numeric, Multiple Select
- Questions from different topics

## Support

If you encounter issues:
1. Check server logs
2. Verify database connection
3. Ensure models are imported correctly
4. Check API endpoints are accessible

Happy question adding! 🎓

