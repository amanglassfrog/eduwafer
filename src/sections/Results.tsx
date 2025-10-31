import { motion } from 'framer-motion'
import { FaArrowUp, FaChartLine } from 'react-icons/fa'

export default function Results() {
  return (
    <section className="py-20 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Real Results from{' '}
            <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              Real Students
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            See the dramatic improvements our students achieve in just weeks
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-dark rounded-3xl p-12 mb-16 text-center max-w-4xl mx-auto"
        >
          <FaChartLine className="text-6xl text-green-400 mx-auto mb-6" />
          <h3 className="text-5xl font-bold text-white mb-4">
            Students improved by{' '}
            <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              average 23%
            </span>
          </h3>
          <p className="text-2xl text-gray-300">in just 45 days</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {[
            { name: 'Rahul K.', before: 58, after: 89, subject: 'Physics' },
            { name: 'Priya S.', before: 64, after: 92, subject: 'Chemistry' },
            { name: 'Arjun M.', before: 52, after: 85, subject: 'Maths' }
          ].map((student, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="glass-dark rounded-3xl p-8">
                <h4 className="text-xl font-bold text-white mb-2">{student.name}</h4>
                <p className="text-gray-400 mb-6">{student.subject}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">Before</span>
                  <span className="text-3xl font-bold text-red-400">{student.before}%</span>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">After</span>
                  <span className="text-3xl font-bold text-green-400 flex items-center gap-2">
                    {student.after}%
                    <FaArrowUp />
                  </span>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <p className="text-sm text-green-400 font-semibold">
                    Improvement: +{student.after - student.before}%
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}


