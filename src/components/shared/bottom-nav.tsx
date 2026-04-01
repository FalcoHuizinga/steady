'use client'

import { useNavigationStore, type AppTab } from '@/stores/navigation-store'
import { cn } from '@/lib/utils'
import { Sun, ClipboardPen, Upload, BarChart3, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const tabs: { id: AppTab; label: string; Icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'This Week', Icon: Sun },
  { id: 'check-in', label: 'Check-in', Icon: ClipboardPen },
  { id: 'import', label: 'Import', Icon: Upload },
  { id: 'history', label: 'History', Icon: BarChart3 },
  { id: 'settings', label: 'Settings', Icon: Settings },
]

export function BottomNav() {
  const { activeTab, setActiveTab } = useNavigationStore()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-stone-200 pb-[env(safe-area-inset-bottom)] z-50">
      <div className="flex justify-around items-center h-14 max-w-lg mx-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[56px]',
              activeTab === tab.id
                ? 'text-stone-900'
                : 'text-stone-400 hover:text-stone-600'
            )}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            <tab.Icon className="w-5 h-5" strokeWidth={activeTab === tab.id ? 2 : 1.5} />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
