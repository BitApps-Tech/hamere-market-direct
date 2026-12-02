/**
 * Mobile Card List - Responsive alternative to table on small screens
 */

import * as React from "react"
import { cn } from "@/lib/utils"
import { Card } from "./card"

interface MobileCardListProps<TData> {
  data: TData[]
  renderCard: (item: TData, index: number) => React.ReactNode
  emptyMessage?: string
}

export function MobileCardList<TData>({
  data,
  renderCard,
  emptyMessage = "No items found"
}: MobileCardListProps<TData>) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
        <div className="text-4xl opacity-20">📋</div>
        <div className="text-foreground opacity-60">{emptyMessage}</div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {data.map((item, index) => renderCard(item, index))}
    </div>
  )
}

