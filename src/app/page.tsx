'use client'

import { useEffect, useState } from 'react'

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  if (!mounted) return null

  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-semibold text-stone-800">Steady</h1>
        <p className="text-stone-500 text-lg">Weekly guidance for recovery and load</p>
        <div className="w-16 h-1 bg-stone-300 mx-auto rounded-full" />
        <p className="text-stone-400 text-sm">Setting up...</p>
      </div>
    </main>
  )
}
