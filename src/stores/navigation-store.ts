'use client'

import { create } from 'zustand'
import { getWeekStart } from '@/lib/utils'

export type AppTab = 'dashboard' | 'check-in' | 'import' | 'history' | 'settings'

interface NavigationState {
  activeTab: AppTab
  currentWeekStart: string
  setActiveTab: (tab: AppTab) => void
  setCurrentWeekStart: (weekStart: string) => void
}

export const useNavigationStore = create<NavigationState>((set) => ({
  activeTab: 'dashboard',
  currentWeekStart: getWeekStart(),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setCurrentWeekStart: (weekStart) => set({ currentWeekStart: weekStart }),
}))
