import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { FaSearch } from 'react-icons/fa'
import Button from './Button'

export default function Header() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-white/10 bg-white/5 border-b border-white/10">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 shadow-lg" />
          <span className="text-white text-xl font-bold tracking-tight">Eduwafer</span>
        </a>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-64 rounded-full bg-white/10 text-white placeholder:text-gray-300 px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-200" />
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/login')}>Login</Button>
        </div>

        {/* Mobile search toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-white" aria-label="Toggle search">
          <FaSearch />
        </button>
      </div>

      {/* Mobile search */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-6 pb-4 md:hidden"
          >
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full rounded-full bg-white/10 text-white placeholder:text-gray-300 px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-200" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
