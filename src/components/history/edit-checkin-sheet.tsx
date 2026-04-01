'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { CheckInForm } from '@/components/check-in/check-in-form'
import { useWeeklyCheckIn } from '@/hooks/use-database'
import { formatDate, getWeekEndDate } from '@/lib/utils'

interface EditCheckInSheetProps {
  weekStart: string | null
  onClose: () => void
}

export function EditCheckInSheet({ weekStart, onClose }: EditCheckInSheetProps) {
  const checkIn = useWeeklyCheckIn(weekStart ?? '')
  // Wait for the query to resolve when weekStart is valid
  const isReady = weekStart != null && checkIn !== undefined

  return (
    <Sheet open={weekStart != null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader className="text-left pb-2">
          <SheetTitle>
            {weekStart
              ? `Edit check-in: ${formatDate(weekStart)} – ${formatDate(getWeekEndDate(weekStart))}`
              : 'Edit check-in'}
          </SheetTitle>
        </SheetHeader>

        {isReady && weekStart && (
          <div className="pb-8">
            <CheckInForm
              weekStart={weekStart}
              existingCheckIn={checkIn}
              onComplete={onClose}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
