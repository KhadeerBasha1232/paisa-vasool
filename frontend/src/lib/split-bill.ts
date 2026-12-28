/** Splits an amount in paise so that the parts always add up to it exactly. */
export function equalShares(paise: number, people: number): number[] {
  const each = Math.floor(paise / people)
  const spare = paise - each * people
  // The odd paise go to the first ones, one each
  return Array.from({ length: people }, (_, index) => each + (index < spare ? 1 : 0))
}
