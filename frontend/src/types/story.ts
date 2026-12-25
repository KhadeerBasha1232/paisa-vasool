export interface StoryText {
  months: {
    name: string
    scene: string
    /** Only in a month without a call */
    choices?: [string, string]
    outcomes?: [string, string]
  }[]
  /** Small questions, by the place of the month they follow */
  extras: Record<string, { text: string; choices: [string, string] } | undefined>
  /** Best first */
  endings: { title: string; text: string }[]
}
