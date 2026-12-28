/** Prices to catch by ear. The other choices are what people mishear them as. */
export const spokenPrices: Record<string, { amount: number; others: number[] }> = {
  n150: { amount: 150, others: [250, 105, 200] },
  n350: { amount: 350, others: [250, 375, 450] },
  n175: { amount: 175, others: [200, 225, 275] },
  n1250: { amount: 1250, others: [1200, 1350, 12500] },
  n2500: { amount: 2500, others: [1500, 2250, 3500] },
  n4500: { amount: 4500, others: [3500, 4250, 5500] },
}

function shuffled<T>(items: T[]): T[] {
  const mixed = [...items]
  for (let index = mixed.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[mixed[index], mixed[other]] = [mixed[other], mixed[index]]
  }
  return mixed
}

export interface EarQuestion {
  key: string
  amount: number
  choices: number[]
}

/** All six prices once, in a new order */
export function newEarRound(): EarQuestion[] {
  return shuffled(Object.entries(spokenPrices)).map(([key, { amount, others }]) => ({
    key,
    amount,
    choices: shuffled([amount, ...others]),
  }))
}
