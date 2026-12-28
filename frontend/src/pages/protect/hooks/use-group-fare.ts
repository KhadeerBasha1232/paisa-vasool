import { useState } from "react"

import type { FareBasis } from "@/lib/shop-checks"
import type { SpokenTurn } from "@/types/tools"

export interface FareReview {
  /** What the seller said, or nothing when the player typed the price */
  said: string
  amount: number | null
  basis: FareBasis | null
  /** The words that say who the price is for */
  words: string
  extra: boolean
}

/** Several people sharing one price. Nothing is offered until it's clear what the price is for. */
export function useGroupFare() {
  const [people, setPeople] = useState<number | null>(null)
  const [review, setReview] = useState<FareReview | null>(null)
  const [total, setTotal] = useState<number | null>(null)

  const open = (next: Partial<FareReview> = {}) => {
    setTotal(null)
    setReview({ said: "", amount: null, basis: null, words: "", extra: false, ...next })
  }
  const clear = () => {
    setReview(null)
    setTotal(null)
  }
  return {
    /** Null when the price is for one buyer */
    people: people !== null && people >= 2 ? people : null,
    typed: people,
    review,
    total,
    setPeople(next: number | null) {
      setPeople(next)
      clear()
    },
    open,
    clear,
    change: (next: Partial<FareReview>) => setReview((now) => now && { ...now, ...next }),
    /** An older server sends no fare, and then the player says what it was */
    hear: (turn: SpokenTurn) => open({ said: turn.said, ...turn.fare }),
    confirm(amount: number) {
      setTotal(amount)
      setReview(null)
    },
  }
}

export type GroupFareState = ReturnType<typeof useGroupFare>
