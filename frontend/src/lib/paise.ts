/** Real money is added up in whole paise, so ₹100.75 − ₹88.25 is exactly ₹12.50. */
export const toPaise = (rupees: number) => Math.round(rupees * 100)
export const toRupees = (paise: number) => paise / 100

const MAX_RUPEES = 100_000_000

/** Reads "1,00,250.50". Null when it isn't an amount. */
export function parseRupees(text: string): number | null {
  const plain = text.replace(/[₹,\s]/g, "")
  if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(plain)) return null
  const amount = toRupees(toPaise(Number(plain)))
  return amount <= MAX_RUPEES ? amount : null
}
