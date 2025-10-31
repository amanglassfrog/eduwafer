import { motion } from 'framer-motion'
import { FaStar } from 'react-icons/fa'

interface TestimonialProps {
  name: string
  role: string
  image: string
  text: string
  rating: number
  improvement?: string
}

export default function Testimonial({ name, role, image, text, rating, improvement }: TestimonialProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="glass-dark rounded-2xl p-6 mx-4 min-w-[300px] max-w-[350px]"
    >
      <div className="flex items-center mb-4">
        <img src={image} alt={name} className="w-16 h-16 rounded-full object-cover mr-4" />
        <div>
          <h4 className="font-semibold text-white">{name}</h4>
          <p className="text-sm text-gray-300">{role}</p>
        </div>
      </div>
      
      <div className="flex mb-3">
        {Array.from({ length: rating }).map((_, i) => (
          <FaStar key={i} className="text-yellow-400" />
        ))}
      </div>
      
      <p className="text-gray-200 mb-3">"{text}"</p>
      
      {improvement && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm font-semibold text-green-400">Score Improvement: {improvement}</p>
        </div>
      )}
    </motion.div>
  )
}


