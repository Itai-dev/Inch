'use client'

import { useEffect } from 'react'

export const BOARD_KEY = 'board'

/** Notes which board is open ('' the main one, else a category's address): a model's page then offers the models before and after her on that board. */
export function BoardMark({ board }: { board: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem(BOARD_KEY, board)
    } catch {}
  }, [board])
  return null
}
