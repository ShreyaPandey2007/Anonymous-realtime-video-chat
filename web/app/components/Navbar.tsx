
'use client'
import React from 'react'
import { motion } from "framer-motion";
import { Sparkles } from 'lucide-react'

const Navbar = ({ show }: { show: boolean }) => {
  if (!show) return null
  return (
    <motion.div
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className='fixed top-0 left-0 right-0 z-30 bg-black/60 backdrop-blur border-b border-white/10'
    >
      <div className='max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2'>
        
        <span className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/20'>
          <Sparkles size={16} className="text-blue-400" />
        </span>

        <span className='text-base font-semibold text-white tracking-tight'>
          Talky
        </span>

      </div>
    </motion.div>
  )
}

export default Navbar