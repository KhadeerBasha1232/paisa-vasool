import assert from "node:assert/strict"
import { test } from "node:test"

import { accountTotal, coverChange, deposits, dishShares, hasRepeat, readBack } from "../src/lib/account-checks.ts"
import { homeCost, homeFlip, missedDeliveries, recharges, switching, turns } from "../src/lib/plan-checks.ts"
import { feeCeiling, judgeBluff } from "../src/lib/repair-demo.ts"
import { findRepeats, sampleMessages } from "../src/lib/repeat-charges.ts"
import {
  basketChange,
  changeDue,
  compareOffers,
  flipPoint,
  groupTotal,
  justEnough,
  partRefund,
  weighed,
} from "../src/lib/shop-checks.ts"

test("one missing charge decides which quote wins", () => {
  assert.equal(flipPoint(5000, 4700), 300)
  assert.equal(flipPoint(5000, 5000), 0)
  assert.ok(flipPoint(5000, 5200) < 0)
})

test("a group price is multiplied only when it is for each person", () => {
  assert.equal(groupTotal(300, 4, "each"), 1200)
  assert.equal(groupTotal(300, 4, "total"), 300)
  assert.equal(groupTotal(300, 3, "each"), 900)
  assert.equal(groupTotal(33.35, 3, "each"), 100.05)
})

test("a trip to collect counts, and never goes to the seller", () => {
  assert.deepEqual(compareOffers(650, 720, 100), { withTrip: 750, gap: 30 })
  assert.equal(compareOffers(650, 720, 70).gap, 0)
})

test("change from cash and a digital payment", () => {
  assert.equal(changeDue(765, 500, 300), 35)
  assert.equal(changeDue(765, 500, 0), -265)
})

test("the fewest rupees for enough", () => {
  const small = { price: 40, size: 300 }
  const large = { price: 110, size: 1000 }
  assert.deepEqual(justEnough(600, small, large), { counts: [2, 0], cost: 80, spare: 0 })
  assert.deepEqual(justEnough(1300, small, large), { counts: [1, 1], cost: 150, spare: 0 })
  assert.equal(justEnough(0, small, large), null)
})

test("a container is taken off once", () => {
  assert.deepEqual(weighed(180, 1100, 100, false), { grams: 1000, pay: 180, withContainer: 198 })
  assert.equal(weighed(180, 1000, 100, true)?.pay, 180)
  assert.equal(weighed(180, 90, 100, false), null)
})

test("free delivery can cost more", () => {
  const basket = { now: 460, fee: 29, extra: 40, newFee: 0, lostCoupon: 0 }
  assert.equal(basketChange(basket).more, 11)
  assert.equal(basketChange({ ...basket, fee: 49 }).more, -9)
  assert.equal(basketChange({ ...basket, lostCoupon: 50 }).more, 61)
})

test("a return can lose the coupon", () => {
  const order = { paid: 1000, item: 400, coupon: 200, fee: 50 }
  assert.deepEqual(partRefund({ ...order, losesCoupon: true }), { kept: 800, back: 150 })
  assert.equal(partRefund({ ...order, losesCoupon: false })?.back, 350)
  assert.equal(partRefund({ ...order, item: 1300, losesCoupon: true }), null)
})

test("only whole recharges are counted", () => {
  assert.deepEqual(recharges(299, 28, 364), { count: 13, total: 3887, spare: 0 })
  assert.deepEqual(recharges(849, 84, 364), { count: 5, total: 4245, spare: 56 })
  assert.equal(recharges(299, 0, 364), null)
})

test("switching wins and then loses again", () => {
  const plan = { stay: 499, fee: 500, price: 299, months: 3, later: 599 }
  const ahead = switching(plan, 5)
  assert.deepEqual(ahead, [-300, -100, 100, 0, -100])
  assert.deepEqual(turns(ahead), { from: 3, until: 4 })
  assert.equal(switching({ ...plan, later: null }).length, 3)
})

test("office days can change which home is cheaper", () => {
  const near = { rent: 10_000, trip: 40 }
  const far = { rent: 9_000, trip: 120 }
  assert.equal(homeCost(near, 12) - homeCost(far, 12), 40)
  assert.deepEqual(homeFlip(far, near), { days: 13, cheaper: 2 })
  assert.equal(homeCost(far, 20) - homeCost(near, 20), 600)
  assert.equal(homeFlip(far, { ...near, trip: 120 }), null)
})

test("missed deliveries that were already credited aren't asked for again", () => {
  const days = Array(30).fill("delivered")
  days[3] = days[8] = days[15] = "missed"
  assert.deepEqual(missedDeliveries(days, 60), { missed: [4, 9, 16], amount: 180 })
  days[3] = "credited"
  assert.equal(missedDeliveries(days, 60).amount, 120)
})

test("a shop account with a missing credit", () => {
  const line = (kind: "bought" | "paid" | "returned", amount: number) => ({ id: kind, kind, name: "", amount })
  const lines = [line("bought", 250), line("paid", 300), line("returned", 50)]
  assert.equal(accountTotal(600, lines), 500)
  assert.equal(hasRepeat(lines), false)
  assert.equal(hasRepeat([...lines, line("paid", 300)]), true)
})

test("a deposit is due only on what went back", () => {
  const event = (kind: "taken" | "returned" | "refund", value: number) => ({ id: kind, kind, value })
  const events = [event("taken", 4), event("returned", 3), event("refund", 300)]
  assert.deepEqual(deposits(events, 150), { out: 1, held: 150, due: 150 })
  assert.equal(deposits([...events, event("returned", 1)], 150).due, 300)
})

test("each dish goes to those who had it", () => {
  const dish = (amount: number, people: number[]) => ({ id: "", name: "", amount, people })
  assert.deepEqual(dishShares([dish(200, [0, 1]), dish(10, [0, 1]), dish(90, [1])], 2), [105, 195])
  const three = dishShares([dish(100, [0, 1, 2])], 3)
  assert.deepEqual(three, [33.34, 33.33, 33.33])
  assert.equal(Math.round(dishShares([dish(-100, [0, 1, 2])], 3).reduce((a, b) => a + b) * 100), -10_000)
})

test("two people can agree on the price and not on what is left", () => {
  const mine = { total: 3500, paid: 500, day: "2027-01-05" }
  assert.deepEqual(readBack(mine, { ...mine, paid: 1000 }), { differs: ["paid"], rest: [3000, 2500] })
  assert.deepEqual(readBack(mine, { ...mine }).differs, [])
})

test("a shorter warranty is noticed", () => {
  assert.deepEqual(coverChange({ before: 12, after: 3, same: "yes" }), { state: "less", less: 9 })
  assert.equal(coverChange({ before: 12, after: 12, same: "yes" }).state, "same")
  assert.equal(coverChange({ before: 12, after: null, same: "yes" }).state, "unknown")
  assert.equal(coverChange({ before: 12, after: 3, same: "no" }).state, "different")
})

test("a savings goal sets the highest charge", () => {
  assert.equal(feeCeiling(900), 400)
  assert.equal(feeCeiling(1500), -200)
})

test("a bluff is caught by seeing the charge and by the sum", () => {
  const bluff = { removed: 600, added: 150 }
  const answer = { agrees: false, sawAdded: true, amount: 450 }
  assert.deepEqual(judgeBluff(bluff, answer), { spotted: true, counted: true })
  assert.deepEqual(judgeBluff(bluff, { ...answer, amount: 600 }), { spotted: true, counted: false })
  assert.equal(judgeBluff(bluff, { agrees: true, sawAdded: false, amount: null }).spotted, false)
  assert.equal(judgeBluff({ removed: 1300, added: 0 }, { agrees: true, sawAdded: false, amount: null }).spotted, true)
})

test("a rise needs two equal months right before it", () => {
  const gym = (messages: string) => findRepeats(messages).find(({ name }) => name === "FITZONE GYM")
  const rise = gym(sampleMessages)?.rise
  assert.deepEqual([rise?.from, rise?.to], [899, 999])
  const paid = (amount: number, month: string) =>
    `Rs.${amount} debited from A/c XX21 on 05-${month} towards FITZONE GYM. AutoPay.`
  const two = [paid(899, "10-26"), paid(899, "11-26")]
  assert.equal(gym([...two, paid(899, "11-26"), paid(999, "12-26")].join("\n"))?.rise, null)
  assert.equal(gym([paid(899, "09-26"), paid(899, "10-26"), paid(999, "12-26")].join("\n"))?.rise, null)
  assert.ok(gym([paid(899, "11-26"), paid(899, "12-26"), paid(999, "01-27")].join("\n"))?.rise)
  const refund = "Rs.100 refund received on 06-12-26 from shop at FITZONE GYM."
  assert.equal(gym([...two, paid(999, "12-26"), refund].join("\n"))?.rise, null)
})
