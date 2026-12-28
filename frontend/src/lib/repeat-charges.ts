/** Finds charges that come again and again in bank messages. Runs on the device, sends nothing. */

export interface RepeatCharge {
  name: string
  /** The latest amount */
  amount: number
  /** In how many different months it was seen */
  months: number
  /** The bank called it an automatic payment */
  automatic: boolean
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

export function findRepeats(messages: string): RepeatCharge[] {
  const shops = new Map<string, { name: string; seen: { amount: number; month: string | null }[]; automatic: boolean }>()
  for (const line of messages.split(/\n+/)) {
    const amount = Number(AMOUNT.exec(line)?.[1].replaceAll(",", ""))
    const name = SHOP.exec(line)?.[1].trim()
    if (!amount || !name || !PAID.test(line) || NOT_PAID.test(line)) continue
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, "")
    const shop = shops.get(key) ?? { name, seen: [], automatic: false }
    shop.seen.push({ amount, month: monthIn(line) })
    shop.automatic ||= AUTOMATIC.test(line)
    shops.set(key, shop)
  }
  return [...shops.values()]
    .map(({ name, seen, automatic }) => {
      const dated = [...seen].sort((a, b) => (a.month ?? "").localeCompare(b.month ?? ""))
      const { amount } = dated[dated.length - 1]
      const alike = seen.filter((one) => Math.abs(one.amount - amount) <= amount * SAME)
      const months = new Set(alike.flatMap(({ month }) => month ?? [])).size
      return { name, amount, months, automatic }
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
