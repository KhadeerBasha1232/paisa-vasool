const formatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 })

export function formatRupees(amount: number): string {
  return `₹${formatter.format(amount)}`
}

const paise = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Keeps the paise, for checking a bill line by line. */
export function formatExact(amount: number): string {
  return Number.isInteger(amount) ? formatRupees(amount) : `₹${paise.format(amount)}`
}
