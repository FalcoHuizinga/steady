'use client'

import { create } from 'zustand'

interface UIState {
  isExplainabilityOpen: boolean
  setExplainabilityOpen: (open: boolean) => void
  selectedHistoryWeek: string | null
  setSelectedHistoryWeek: (week: string | null) => void
}

export const useUIStore = create<UIState>((set) => ({
  isExplainabilityOpen: false,
  setExplainabilityOpen: (open) => set({ isExplainabilityOpen: open }),
  selectedHistoryWeek: null,
  setSelectedHistoryWeek: (week) => set({ selectedHistoryWeek: week }),
}))
