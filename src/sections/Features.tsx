import { motion } from 'framer-motion'
import { FaRobot, FaBook, FaChartLine, FaClock, FaQuestionCircle, FaUserFriends } from 'react-icons/fa'
import Card from '../components/Card'

const features = [
  { icon: FaRobot, title: 'AI Study Planner', description: 'Personalized schedule tailored to your remaining days. AI analyzes your strengths and creates the perfect study plan.', gradient: 'from-purple-500 to-pink-500' },
  { icon: FaBook, title: 'Smart Question Bank', description: 'Previous year papers + AI-predicted questions. Practice with CBSE-focused problems to ace your exam.', gradient: 'from-blue-500 to-cyan-500' },
  { icon: FaChartLine, title: 'Weak Area Detector', description: 'AI identifies knowledge gaps automatically. Focus on what matters most to maximize your score.', gradient: 'from-orange-500 to-red-500' },
  { icon: FaClock, title: 'Quick Revision Notes', description: 'Complete chapter summaries in 10 minutes. Perfect for last-minute revision and quick concept recall.', gradient: 'from-green-500 to-emerald-500' },
  { icon: FaQuestionCircle, title: '24/7 Doubt Solver', description: 'Ask any doubt anytime, get instant AI explanations. Never stuck, always progressing forward.', gradient: 'from-indigo-500 to-purple-500' },
  { icon: FaUserFriends, title: 'Progress Dashboard', description: 'Parents can track your daily progress. See your improvement journey in real-time.', gradient: 'from-pink-500 to-rose-500' }
]

export default function Features() {
  return (
    <section className="py-20 bg-gradient-to-b from-slate-800 to-slate-900">
      <div className="container mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Everything You Need to <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Score 90+</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">Powered by AI, designed for success. No fluff, just results.</p>
        </motion.div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }}>
                <Card>
                  <div className="text-center">
                    <div className={`inline-block p-4 bg-gradient-to-r ${feature.gradient} rounded-2xl mb-4`}>
                      <Icon className="text-white text-3xl" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-gray-300">{feature.description}</p>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
