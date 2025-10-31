# Eduwafer - AI-Powered CBSE Exam Preparation Platform

A modern, high-converting landing page with authentication system for an AI-powered CBSE exam preparation platform.

## Features

- **Modern Landing Page** with smooth animations and glassmorphism design
- **Authentication System** with MongoDB backend (Login/Register)
- **User Roles** - Student and Admin dashboards
- **Protected Routes** - JWT-based authentication
- **Responsive Design** - Mobile-first approach
- **Real-time Dashboard** - Personalized study plans

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Router** - Navigation
- **React Icons** - Iconography

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** - Authentication
- **bcrypt** - Password hashing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd eduwafer
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd server
npm install
cd ..
```

4. Create environment file:
```bash
cp server/.env.example server/.env
```

5. Update `.env` with your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/eduwafer
JWT_SECRET=your-secret-key-change-in-production
PORT=3000
```

### Running the Application

1. Start MongoDB (if running locally):
```bash
mongod
```

2. Start the backend server (in one terminal):
```bash
npm run server
```
OR
```bash
cd server
npm run dev
```

3. Start the frontend (in another terminal):
```bash
npm run dev
```

4. Open your browser:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Project Structure

```
eduwafer/
├── src/
│   ├── components/    # Reusable components (Header, Footer, Button, etc.)
│   ├── pages/         # Page components (Landing, Login, Register, Dashboard)
│   ├── sections/      # Landing page sections
│   ├── App.tsx        # Main app with routing
│   └── main.tsx       # Entry point
├── server/
│   ├── models/        # MongoDB models
│   ├── routes/        # API routes
│   ├── middleware/    # Auth middleware
│   └── index.ts       # Server entry point
└── package.json
```

## API Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/health` - Health check

## User Roles

- **Student** - Access to study plans, progress tracking, doubt solving
- **Admin** - Access to user management, analytics, content management

## Environment Variables

### Backend (.env)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Server port (default: 3000)

## Building for Production

```bash
# Frontend
npm run build

# Backend
cd server
npm run build
npm start
```

## License

MIT
