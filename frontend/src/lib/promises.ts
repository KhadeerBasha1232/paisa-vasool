import { createDeviceStore, useDeviceStore } from "@/lib/device-store"
import { newId } from "@/lib/new-id"
import { outcomes } from "@/lib/outcomes"
import { toPaise, toRupees } from "@/lib/paise"

/** Money that really changed hands */
export interface Payment {
  id: string
  amount: number
  /** YYYY-MM-DD */
  day: string
  /** What was promised before it, so undoing it brings that back */
  before: { due: string; next: number | null }
}

/** Money someone said they would pay */
export interface MoneyPromise {
  id: string
  name: string
  /** Everything that was owed at the start. Payments never change it. */
  amount: number
  /** YYYY-MM-DD, or "" while no exact day is known */
  due: string
  /** "out" when the player is the one who pays */
  direction?: "in" | "out"
  /** The part promised for the next date, if it isn't everything */
  next?: number | null
  payments?: Payment[]
}

const DAY_MS = 86_400_000

const isList = (value: unknown): value is MoneyPromise[] => Array.isArray(value)
const store = createDeviceStore<MoneyPromise[]>("paisa-vasool-promises", [], isList)

/** What was paid, and what is left. A promise alone never lowers it. */
export function balanceOf({ amount, payments = [] }: MoneyPromise) {
  const paid = payments.reduce((sum, payment) => sum + toPaise(payment.amount), 0)
  return { paid: toRupees(paid), left: toRupees(Math.max(0, toPaise(amount) - paid)) }
}

/** Open ones first, by date. Those without a date come after them. */
function order(a: MoneyPromise, b: MoneyPromise) {
  const rank = (one: MoneyPromise) => (balanceOf(one).left === 0 ? 2 : one.due ? 0 : 1)
  return rank(a) - rank(b) || a.due.localeCompare(b.due)
}

function update(id: string, change: (promise: MoneyPromise) => MoneyPromise) {
  const next = store.get().map((promise) => (promise.id === id ? change(promise) : promise))
  const saved = store.set(next.sort(order))
  const promise = next.find((one) => one.id === id)
  if (!promise || promise.direction === "out") return saved
  // Their own money coming back. It has one entry, and it is never called a saving
  const entry = `promise:${id}`
  const { paid } = balanceOf(promise)
  if (paid === 0) return outcomes.remove(entry) && saved
  return (
    outcomes.put({
      id: entry,
      kind: "recovered",
      evidence: "self",
      paise: toPaise(paid),
      label: promise.name,
    }) && saved
  )
}

/** Promises kept only on this device, the most urgent first. */
export const promises = {
  add: (promise: Omit<MoneyPromise, "id" | "payments">) =>
    store.set([...store.get(), { ...promise, id: Date.now().toString(36) }].sort(order)),
  setDue: (id: string, due: string) => update(id, (promise) => ({ ...promise, due })),
  /** Records a payment. The same one sent twice counts once. */
  pay: (id: string, amount: number, paymentId = newId()) =>
    update(id, (promise) => {
      const { due, next = null, payments = [] } = promise
      if (payments.some((payment) => payment.id === paymentId)) return promise
      const day = dayFromNow()
      const rest = next === null ? 0 : toRupees(toPaise(next) - toPaise(amount))
      return {
        ...promise,
        payments: [...payments, { id: paymentId, amount, day, before: { due, next } }],
        // Once the promised part has come, nobody has named a day for the rest
        next: rest > 0 ? rest : null,
        due: next !== null && rest <= 0 ? "" : due,
      }
    }),
  undoPayment: (id: string) =>
    update(id, (promise) => {
      const last = promise.payments?.at(-1)
      if (!last) return promise
      return { ...promise, ...last.before, payments: promise.payments!.slice(0, -1) }
    }),
  /** Money that came back stays in the jar */
  remove: (id: string) => store.set(store.get().filter((item) => item.id !== id)),
}

export function usePromises() {
  return useDeviceStore(store)
}

/** The local date as YYYY-MM-DD, some days from now */
export function dayFromNow(days = 0) {
  const day = new Date()
  day.setDate(day.getDate() + days)
  const two = (value: number) => String(value).padStart(2, "0")
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`
}

/** Whole days since a date. Negative when it's still ahead. */
export function daysLate(due: string) {
  return Math.round((Date.parse(dayFromNow()) - Date.parse(due)) / DAY_MS)
}
