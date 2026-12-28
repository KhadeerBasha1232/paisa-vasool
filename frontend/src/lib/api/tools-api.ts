import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LanguageCode } from "@/lib/languages"
import type { DemoMove } from "@/lib/repair-demo"
import type { SecondTry, Skill } from "@/types/game"
import type { WorkStep } from "@/types/steps"
import type {
  Bill,
  BillRow,
  CancelMove,
  CheckedBill,
  Directions,
  EmiFigures,
  Exercise,
  ExcuseAnswer,
  Offer,
  QuickAnswer,
  QuickRound,
  SmallPrint,
  SpentItem,
  SpokenSummaryAnswer,
  SpokenTurn,
  TwoOffers,
  BargainStep,
  SummaryFigures,
  ScamCheck,
  Translation,
  TranslationReview,
  TrapMove,
} from "@/types/tools"

export interface VoiceRequest {
  recording: Blob
  level: string
  move: string
  language: LanguageCode
}

function form(values: Record<string, string | Blob>) {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) {
    if (typeof value === "string") data.append(name, value)
    else data.append(name, value, name)
  }
  return data
}

function words(said: string | Blob): Record<string, string | Blob> {
  return typeof said === "string" ? { text: said } : { audio: said }
}

export const toolsApi = {
  /** One line said again after a call. The score doesn't change. */
  sayAgain: ({ recording, ...line }: VoiceRequest) =>
    api.post<SecondTry>(endpoints.sayAgain, { body: form({ audio: recording, ...line }) }),

  checkMessage: (message: { text: string } | { picture: Blob }) =>
    api.post<ScamCheck>(endpoints.scamCheck, { body: form({ ...message }) }),

  writeMessage: (audio: Blob, language: LanguageCode) =>
    api.post<{ text: string }>(endpoints.message, { body: form({ audio, language }) }),

  translate: (text: string, source: LanguageCode, target: LanguageCode) =>
    api.post<Translation>(endpoints.translate, { body: { text, source, target } }),

  /** Compares the two again after the translation was corrected by hand */
  checkTranslation: (original: string, translated: string) =>
    api.post<TranslationReview>(endpoints.translateCheck, { body: { original, translated } }),

  readBill: (picture: Blob) => api.post<Bill>(endpoints.bill, { body: form({ picture }) }),

  /** Every line of a bill or quote, with what is worth asking about */
  checkBill: (picture: Blob) =>
    api.post<CheckedBill>(endpoints.billCheck, { body: form({ picture }) }),

  /** A quote is read like a bill, together with what its price includes */
  checkQuote: (picture: Blob) =>
    api.post<CheckedBill>(endpoints.billCheck, { body: form({ picture, is_quote: "true" }) }),

  /** Checks the arithmetic again after a correction */
  reviewBill: ({ rows = [], discount, total }: CheckedBill) =>
    api.post<Pick<CheckedBill, "findings">>(endpoints.billReview, {
      body: {
        rows: rows.map(({ id, kind, name, amount, quantity, rate, percent }) => ({
          id,
          kind,
          name,
          amount,
          quantity,
          rate,
          percent,
        })),
        discount,
        total,
      },
    }),

  /** The row and amount in a spoken correction. Nothing changes until the player agrees. */
  correctBill: (answer: string | Blob, rows: BillRow[], language: LanguageCode) =>
    api.post<{ said: string; row: number | null; amount: number | null }>(endpoints.billCorrect, {
      body: form({
        ...words(answer),
        language,
        rows: JSON.stringify(rows.map(({ name, amount }) => ({ name, amount }))),
      }),
    }),

  /** Names on two bills that may mean the same thing */
  matchNames: (first: string[], last: string[]) =>
    api.post<{ first: string; last: string }[]>(endpoints.matchNames, { body: { first, last } }),

  /** The names in the player's language. Null where one couldn't be kept exact. */
  namesIn: (names: string[], language: LanguageCode) =>
    api.post<(string | null)[]>(endpoints.namesIn, { body: { names, language } }),

  /** Our own sentences with these figures in them, read aloud */
  speakSummary: (about: SummaryFigures, language: LanguageCode) =>
    api.post<SpokenSummaryAnswer>(endpoints.summary, { body: { about, language } }),

  readOffer: (picture: Blob) => api.post<Offer>(endpoints.offer, { body: form({ picture }) }),

  findRights: (question: string | Blob, language: LanguageCode) =>
    api.post<{ said: string; cards: string[] }>(endpoints.rightsFind, {
      body: form({ ...words(question), language }),
    }),

  repairDemo: (
    answer: string | Blob,
    step: "question" | "count",
    language: LanguageCode,
    signal: AbortSignal
  ) =>
    api.post<{ said: string; move: DemoMove; steps: WorkStep[] }>(endpoints.repairDemo, {
      body: form({ ...words(answer), step, language }),
      signal,
    }),

  emiTrap: (answer: string | Blob, language: LanguageCode, signal: AbortSignal) =>
    api.post<{ said: string; moves: TrapMove[]; steps: WorkStep[] }>(endpoints.emiTrap, {
      body: form({ ...words(answer), language }),
      signal,
    }),

  cancelTrap: (answer: string | Blob, language: LanguageCode, signal: AbortSignal) =>
    api.post<{ said: string; moves: CancelMove[]; steps: WorkStep[] }>(endpoints.cancelTrap, {
      body: form({ ...words(answer), language }),
      signal,
    }),

  answerExcuse: (excuse: string | Blob, language: LanguageCode) =>
    api.post<ExcuseAnswer>(endpoints.excuse, { body: form({ ...words(excuse), language }) }),

  /** The amounts in a spoken or typed EMI offer. The page does the maths. */
  readEmi: (offer: string | Blob, language: LanguageCode) =>
    api.post<EmiFigures & { said: string }>(endpoints.emi, {
      body: form({ ...words(offer), language }),
    }),

  /**
   * What one person said, in the other person's language and aloud. For a group it stays silent
   * and says who the price seems to be for.
   */
  talk: (said: string | Blob, language: LanguageCode, target: LanguageCode, isGroup = false) =>
    api.post<SpokenTurn>(endpoints.talk, {
      body: form({ ...words(said), language, target, ...(isGroup && { group: "true" }) }),
    }),

  /** The price to collect something and the price delivered, from one sentence */
  readOffers: (said: string | Blob, language: LanguageCode) =>
    api.post<TwoOffers>(endpoints.readOffers, { body: form({ ...words(said), language }) }),

  /** The next offer and a line for it, never above the limit */
  nextOffer: (
    theirWords: string,
    language: LanguageCode,
    target: LanguageCode,
    soFar: { limit: number; offered: number | null; asked?: number; before: string }
  ) => {
    const known = Object.entries(soFar).filter(([, value]) => value)
    return api.post<BargainStep>(endpoints.nextOffer, {
      body: form({
        text: theirWords,
        language,
        target,
        ...Object.fromEntries(known.map(([name, value]) => [name, String(value)])),
      }),
    })
  },

  /** What was bought. The player checks it before anything is added. */
  readSpending: (said: string | Blob, language: LanguageCode) =>
    api.post<{ said: string; items: SpentItem[] }>(endpoints.spent, {
      body: form({ ...words(said), language }),
    }),

  /** Sentences in an agreement that can cost money later */
  readSmallPrint: (agreement: { text: string } | { picture: Blob }) =>
    api.post<SmallPrint>(endpoints.smallPrint, { body: form({ ...agreement }) }),

  /** Which part of the app fits. Nothing opens until the player agrees. */
  ask: (wish: string | Blob, language: LanguageCode) =>
    api.post<Directions>(endpoints.ask, { body: form({ ...words(wish), language }) }),

  startQuick: (language: LanguageCode) =>
    api.post<QuickRound>(endpoints.quick, { body: form({ language }) }),

  /** A situation for one skill, new to the player if there is one left */
  startExercise: (skill: Skill, seen: string[], language: LanguageCode) =>
    api.post<{ id: string; lines: [Exercise] }>(endpoints.quick, {
      body: form({ language, exercise: skill, seen: seen.join(",") }),
    }),

  answerQuick: (roundId: string, key: string, answer: string | Blob, language: LanguageCode) =>
    api.post<QuickAnswer>(endpoints.quickAnswer(roundId), {
      body: form({ ...words(answer), key, language }),
    }),

  sharedTotal: () => api.get<{ rupees: number; entries: number } | null>(endpoints.together),
  addToTotal: (amount: number) => api.post<void>(endpoints.together, { body: { amount } }),

  /** The line to read aloud before a voice can be used */
  permissionLine: (language: LanguageCode, signal?: AbortSignal) =>
    api.get<{ text: string }>(endpoints.permissionLine(language), { signal }),

  /** One of our lines, as base64 MP3 in the voice from the recording */
  hearYourself: ({ recording, ...line }: VoiceRequest) =>
    api.post<{ audio: string }>(endpoints.voice, { body: form({ audio: recording, ...line }) }),
}
