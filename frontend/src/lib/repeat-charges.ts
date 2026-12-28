/** Finds charges that come again and again in bank messages. Runs on the device, sends nothing. */

export interface RepeatCharge {
  name: string
  /** The latest amount */
  amount: number
  /** In how many different months it was seen */
  months: number
  /** The bank called it an automatic payment */
  automatic: boolean
  /** Set when the latest payment is higher than the two months before it, which were equal */
  rise: PriceRise | null
}

export interface PriceRise {
  from: number
  to: number
  /** The three months as YYYY-MM, the oldest first */
  months: string[]
}

const AMOUNT = /(?:rs\.?|inr|₹)\s*(\d[\d,]*(?:\.\d{1,2})?)/i
const PAID = /debited|spent|paid|charged|sent|auto-?\s?pay|mandate|purchase/i
const NOT_PAID = /credited to your|has been credited|received|refund|otp/i
const AUTOMATIC = /auto-?\s?pay|auto-?\s?debit|mandate|e-?nach|standing instruction|recurring|subscription/i
const SHOP =
  /\b(?:towards|at|to|for)\s+(?!a\/?c\b|your\b|you\b|rs\b|inr\b)([a-z][\w&.'@ -]{1,30}?)(?=\s+(?:on|via|ref|upi|using|from|dated|is|was|has|by|avl|with)\b|\s*[.,;:(\n]|$)/i
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
const DATE =
  /\b(\d{1,2})[-/ ](\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-/ ](?:20)?(\d{2})\b/i

/** Prices of the same plan can change a little. More than this is a different purchase. */
const SAME = 0.25

/** The month as YY-MM, or null when the message has no date */
function monthIn(text: string) {
  const found = DATE.exec(text)
  if (!found) return null
  const month = Number(found[2]) || MONTHS.indexOf(found[2].toLowerCase().slice(0, 3)) + 1
  return month >= 1 && month <= 12 ? `${found[3]}-${String(month).padStart(2, "0")}` : null
}

const monthNumber = (month: string) => Number(month.slice(0, 2)) * 12 + Number(month.slice(3))

/** A price rise nobody announced. Anything that could be a second plan or a repeated alert is left out. */
function findRise(seen: { amount: number; month: string | null }[]): PriceRise | null {
  const dated = seen.flatMap(({ amount, month }) => (month ? [{ amount, month }] : []))
  if (dated.length < seen.length) return null
  dated.sort((a, b) => a.month.localeCompare(b.month))
  const last = dated.slice(-3)
  if (last.length < 3) return null
  const [first, second, third] = last
  const inARow =
    monthNumber(second.month) - monthNumber(first.month) === 1 &&
    monthNumber(third.month) - monthNumber(second.month) === 1
  // A fourth message in the oldest month means there were two payments in it
  const isAlone = dated.at(-4)?.month !== first.month
  if (!inARow || !isAlone || first.amount !== second.amount || third.amount <= second.amount) {
    return null
  }
  if (third.amount - second.amount > second.amount * SAME) return null
  return { from: second.amount, to: third.amount, months: last.map(({ month }) => `20${month}`) }
}

export function findRepeats(messages: string): RepeatCharge[] {
  const shops = new Map<string, { name: string; seen: { amount: number; month: string | null }[]; automatic: boolean }>()
  const refunded = new Set<string>()
  for (const line of messages.split(/\n+/)) {
    const amount = Number(AMOUNT.exec(line)?.[1].replaceAll(",", ""))
    const name = SHOP.exec(line)?.[1].trim()
    if (!amount || !name) continue
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, "")
    if (/refund/i.test(line)) refunded.add(key)
    if (!PAID.test(line) || NOT_PAID.test(line)) continue
    const shop = shops.get(key) ?? { name, seen: [], automatic: false }
    shop.seen.push({ amount, month: monthIn(line) })
    shop.automatic ||= AUTOMATIC.test(line)
    shops.set(key, shop)
  }
  return [...shops]
    .map(([key, { name, seen, automatic }]) => {
      const dated = [...seen].sort((a, b) => (a.month ?? "").localeCompare(b.month ?? ""))
      const { amount } = dated[dated.length - 1]
      const alike = seen.filter((one) => Math.abs(one.amount - amount) <= amount * SAME)
      const months = new Set(alike.flatMap(({ month }) => month ?? [])).size
      const rise = refunded.has(key) ? null : findRise(seen)
      return { name, amount, months, automatic, rise }
    })
    .filter(({ months, automatic }) => automatic || months >= 2)
    .sort((a, b) => b.amount - a.amount)
}

/** Made-up messages, so the tool can be tried without real ones */
export const sampleMessages = [
  "Rs.899 debited from A/c XX21 on 05-10-26 towards FITZONE GYM. AutoPay.",
  "Rs.899 debited from A/c XX21 on 05-11-26 towards FITZONE GYM. AutoPay.",
  "Rs.999 debited from A/c XX21 on 05-12-26 towards FITZONE GYM. AutoPay.",
  "INR 199.00 paid to MOVIEBOX on 12-11-26 via UPI mandate.",
  "INR 199.00 paid to MOVIEBOX on 12-12-26 via UPI mandate.",
  "Rs 75 debited on 03 Nov 26 for CLOUD BOX PLUS.",
  "Rs 75 debited on 03 Dec 26 for CLOUD BOX PLUS.",
  "INR 1,250 spent at SABZI MART on 14-12-26.",
  "Rs 20,000 has been credited to your A/c XX21 on 01-12-26.",
].join("\n")
