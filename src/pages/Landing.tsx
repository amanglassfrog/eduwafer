import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaBook, FaGraduationCap, FaTrophy, FaRocket, FaUserGraduate, FaChartLine, FaCheckCircle, FaQuoteLeft } from 'react-icons/fa'

export default function Landing() {
  return (
    <main className="min-h-screen bg-white">
      {/* Minimal Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <FaBook className="text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">Eduwafer</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium transition">
              Log in
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium transition"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Notion Style */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-block mb-6 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100"
            >
              🎓 CBSE Exam Prep • Class 10 & 12
            </motion.div>

            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
              Ace Your CBSE Boards with{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                AI-Powered Learning
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Personalized study plans that adapt to your pace. Complete your syllabus faster, 
              score higher marks, and walk into exams with confidence.
            </p>

            <div className="flex flex-wrap gap-4 justify-center mb-12">
              <Link
                to="/register"
                className="px-8 py-4 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-semibold text-lg transition shadow-lg shadow-gray-900/20 hover:shadow-xl hover:shadow-gray-900/30"
              >
                Start Free Trial
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-white text-gray-900 rounded-lg hover:bg-gray-50 font-semibold text-lg transition border-2 border-gray-200 hover:border-gray-300"
              >
                Already a student?
              </Link>
            </div>

            <div className="flex flex-wrap gap-8 justify-center items-center text-gray-600">
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-green-500" />
                <span className="font-medium">1000+ Students</span>
              </div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-green-500" />
                <span className="font-medium">95% Score Improvement</span>
              </div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-green-500" />
                <span className="font-medium">Expert CBSE Tutors</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Hero Image/Visual */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-2xl"
        >
          <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 mx-auto mb-6 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                <FaGraduationCap className="text-6xl text-blue-600" />
              </div>
              <p className="text-gray-500 text-lg">Interactive Learning Dashboard</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section - Clean Cards */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to excel
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform covers every aspect of your CBSE preparation
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: FaRocket,
                title: 'AI-Powered Study Plans',
                description: 'Personalized schedules that adapt to your learning pace and help you stay on track.',
                color: 'from-blue-500 to-indigo-600',
              },
              {
                icon: FaGraduationCap,
                title: 'Adaptive Learning',
                description: 'Questions that adjust difficulty based on your performance and mastery level.',
                color: 'from-purple-500 to-pink-600',
              },
              {
                icon: FaTrophy,
                title: 'Gamified Experience',
                description: 'Earn points, unlock achievements, and compete with peers on leaderboards.',
                color: 'from-orange-500 to-red-600',
              },
              {
                icon: FaChartLine,
                title: 'Detailed Analytics',
                description: 'Track your progress with comprehensive insights and performance metrics.',
                color: 'from-green-500 to-emerald-600',
              },
              {
                icon: FaUserGraduate,
                title: 'Expert Doubt Solving',
                description: 'Get instant AI-powered answers to your questions with step-by-step solutions.',
                color: 'from-indigo-500 to-blue-600',
              },
              {
                icon: FaBook,
                title: 'CBSE-Aligned Content',
                description: 'Practice with NCERT-based questions and official CBSE exam patterns.',
                color: 'from-cyan-500 to-teal-600',
              },
            ].map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-xl transition-all group"
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-white text-2xl" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by students nationwide
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of CBSE students achieving their goals
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Priya Sharma',
                score: 'Class 12 • 94%',
                text: 'Eduwafer helped me complete my entire Chemistry syllabus in just 2 months. The AI study plan was so accurate!',
              },
              {
                name: 'Arjun Mehta',
                score: 'Class 10 • 96%',
                text: 'From 65% to 96%! The adaptive question system identified my weak areas and helped me improve systematically.',
              },
              {
                name: 'Ananya Reddy',
                score: 'Class 12 • 92%',
                text: 'I loved how the AI doubt solver explained complex Physics concepts. It felt like having a tutor 24/7.',
              },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-xl transition-all"
              >
                <FaQuoteLeft className="text-blue-600 text-3xl mb-4" />
                <p className="text-gray-700 mb-6 leading-relaxed">{testimonial.text}</p>
                <div>
                  <p className="font-bold text-gray-900">{testimonial.name}</p>
                  <p className="text-gray-500 text-sm">{testimonial.score}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to ace your exams?
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            Start your 7-day free trial today. No credit card required.
          </p>
          <Link
            to="/register"
            className="inline-block px-10 py-4 bg-white text-gray-900 rounded-lg hover:bg-gray-100 font-bold text-lg transition shadow-lg"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <FaBook className="text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Eduwafer</span>
            </div>
            <div className="flex gap-8 text-gray-600">
              <a href="#" className="hover:text-gray-900 transition">Privacy</a>
              <a href="#" className="hover:text-gray-900 transition">Terms</a>
              <a href="#" className="hover:text-gray-900 transition">Contact</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-gray-500">
            <p>© 2024 Eduwafer. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}


