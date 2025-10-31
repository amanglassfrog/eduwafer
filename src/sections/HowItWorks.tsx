import { motion } from 'framer-motion'
import { FaClipboardCheck, FaChartBar, FaTrophy } from 'react-icons/fa'

const steps = [
  {
    icon: FaClipboardCheck,
    title: 'Take 5-Min Assessment',
    description: 'Answer a quick quiz. AI analyzes your current level and knowledge gaps.',
    gradient: 'from-orange-500 to-pink-500'
  },
  {
    icon: FaChartBar,
    title: 'Get Personalized Plan',
    description: 'AI creates a custom study schedule optimized for your available time.',
    gradient: 'from-purple-500 to-blue-500'
  },
  {
    icon: FaTrophy,
    title: 'Study Smart, Score High',
    description: 'Follow your plan, track progress daily, and ace your boards with confidence.',
    gradient: 'from-green-500 to-emerald-500'
  }
]

export default function HowItWorks() {
  return (
    <section className="py-20 bg-gradient-to-b from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            How It{' '}
            <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Start your journey to success in just 3 simple steps
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative"
              >
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-full w-full h-1">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: index * 0.2 + 0.5 }}
                      className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                    />
                  </div>
                )}

                <div className="glass-dark rounded-3xl p-8 text-center h-full">
                  <div className="inline-block mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">{index + 1}</span>
                    </div>
                  </div>

                  <div className={`inline-block p-4 bg-gradient-to-r ${step.gradient} rounded-2xl mb-4`}>
                    <Icon className="text-white text-4xl" />
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
                  <p className="text-gray-300">{step.description}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
