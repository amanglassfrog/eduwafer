import { motion } from 'framer-motion'
import { FaExclamationTriangle, FaLightbulb, FaClock } from 'react-icons/fa'
import Card from '../components/Card'

export default function ProblemSolution() {
  return (
    <section className="py-20 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="container mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Syllabus Not Complete? <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">Exam in 60 Days?</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">Don't panic. Our AI-powered platform is designed for students who need to catch up fast.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <Card>
              <div className="text-center">
                <div className="inline-block p-4 bg-red-500/20 rounded-full mb-4">
                  <FaExclamationTriangle className="text-red-400 text-4xl" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">The Problem</h3>
                <ul className="text-left text-gray-300 space-y-3">
                  <li className="flex items-start gap-3"><span className="text-red-400 mt-1">•</span><span>Syllabus incomplete with exams approaching</span></li>
                  <li className="flex items-start gap-3"><span className="text-red-400 mt-1">•</span><span>Don't know what to focus on</span></li>
                  <li className="flex items-start gap-3"><span className="text-red-400 mt-1">•</span><span>No time for regular coaching</span></li>
                  <li className="flex items-start gap-3"><span className="text-red-400 mt-1">•</span><span>Stress and anxiety mounting daily</span></li>
                </ul>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <Card>
              <div className="text-center">
                <div className="inline-block p-4 bg-green-500/20 rounded-full mb-4">
                  <FaLightbulb className="text-green-400 text-4xl" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Our AI Solution</h3>
                <ul className="text-left text-gray-300 space-y-3">
                  <li className="flex items-start gap-3"><span className="text-green-400 mt-1">✓</span><span>AI creates personalized study plan with remaining time</span></li>
                  <li className="flex items-start gap-3"><span className="text-green-400 mt-1">✓</span><span>Smart prioritization: focus on high-weightage topics</span></li>
                  <li className="flex items-start gap-3"><span className="text-green-400 mt-1">✓</span><span>Learn faster with AI explanations & practice</span></li>
                  <li className="flex items-start gap-3"><span className="text-green-400 mt-1">✓</span><span>Track progress daily, build confidence</span></li>
                </ul>
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="glass-dark rounded-3xl p-8">
          <div className="flex items-center justify-center gap-4 mb-8">
            <FaClock className="text-4xl text-orange-400" />
            <h3 className="text-3xl font-bold text-white">How You'll Progress</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-gradient-to-br from-red-500 to-orange-500 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl font-bold">0%</span>
              </div>
              <p className="text-gray-200 font-medium">Day 1</p>
              <p className="text-gray-400 text-sm">Current Level</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl font-bold">60%</span>
              </div>
              <p className="text-gray-200 font-medium">Day 30</p>
              <p className="text-gray-400 text-sm">With AI Plan</p>
            </div>
            <div className="text-center">
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                <span className="text-\xa04xl font-bold">100%</span>
              </div>
              <p className="text-gray-200 font-medium">Exam Day</p>
              <p className="text-gray-400 text-sm">Ready to Ace</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
