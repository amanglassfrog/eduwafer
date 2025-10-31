import { motion } from 'framer-motion'
import Testimonial from '../components/Testimonial'

const testimonials = [
  {
    name: 'Rahul Mehta',
    role: 'Class 12, DPS Delhi',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
    text: "I started just 50 days before exams. Eduwafer's AI planner helped me prioritize perfectly. Scored 92% overall!",
    rating: 5,
    improvement: '52% → 92%'
  },
  {
    name: 'Priya Sharma',
    role: 'Class 12, Modern School',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
    text: 'My parents were worried about my incomplete syllabus. Eduwafer took away all the stress. I felt so prepared!',
    rating: 5,
    improvement: '65% → 89%'
  },
  {
    name: 'Arjun Patel',
    role: 'Class 10, Ryan International',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
    text: 'The AI doubt solver is amazing! Got instant help 24/7. Best investment my parents made for my education.',
    rating: 5,
    improvement: '58% → 87%'
  },
  {
    name: 'Anaya Reddy',
    role: 'Class 12, DAV',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anaya',
    text: "Weak area detector was a game-changer. I didn't even know what I didn't know. Score improved by 35%!",
    rating: 5,
    improvement: '55% → 90%'
  }
]

export default function Testimonials() {
  return (
    <section className="py-20 bg-gradient-to-b from-slate-800 to-indigo-900">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Real Students{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Love Us
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Don't just take our word for it - hear from students who aced their boards
          </p>
        </motion.div>

        <div className="overflow-x-auto pb-8">
          <div className="flex gap-6 min-w-max px-4">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Testimonial {...testimonial} />
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-16 glass-dark rounded-3xl p-8 max-w-4xl mx-auto"
        >
          <h3 className="text-2xl font-bold text-white mb-6 text-center">
            What Parents Say
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-200 italic mb-3">
                "As a working mother, I couldn't guide Rahul's studies. Eduwafer took that burden off my shoulders. The progress dashboard let me track his improvement daily. He went from failing to scoring 92%!"
              </p>
              <p className="text-white font-semibold">— Mrs. Mehta (Mother of Rahul)</p>
            </div>
            <div>
              <p className="text-gray-200 italic mb-3">
                "Priya was so stressed about completing her syllabus. After joining Eduwafer, she became confident and focused. The AI tutor was available anytime she needed help. Worth every rupee."
              </p>
              <p className="text-white font-semibold">— Mr. Sharma (Father of Priya)</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

