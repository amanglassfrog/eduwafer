import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  glass?: boolean
}

export default function Card({ children, className = '', glass = true }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`${glass ? 'glass-dark' : 'bg-slate-800/60 border border-white/10'} rounded-2xl p-6 shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  )
}

