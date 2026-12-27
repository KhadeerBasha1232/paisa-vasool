/** Something that did part of the work. The live names come from backend/app/steps.py */
export type StepService =
  | "saaras"
  | "prism"
  | "clef"
  | "105b"
  | "bulbul_pro"
  | "bulbul_flash"
  | "dictate"
  | "translate"
  | "document"
  | "gemma"
  | "rules"
  | "written"
  /** Voice that was recorded before this answer */
  | "prepared"
  /** The bill that comes with the demo */
  | "sample"
  /** Our example, played without any model */
  | "scripted"

export interface WorkStep {
  service: StepService
  /** Measured on the server. Null when nothing was measured. */
  ms: number | null
  ok: boolean
}
