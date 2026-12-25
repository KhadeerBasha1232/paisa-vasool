/** Where each card's facts come from. Every page here was opened and read before writing the card. */
export const rightsSources = {
  service: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2213227",
  upi_pin:
    "https://www.rbi.org.in/commonperson/Upload/english/Content/PDFs/English%20BEAWARE.pdf",
  arrest: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2068698",
  fraud: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2020570",
  consumer: "https://consumerhelpline.gov.in/",
  online: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1639925",
  recovery: "https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=12378&Mode=0",
  bank_debit: "https://www.rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=13140",
  loan_fee:
    "https://www.rbi.org.in/commonperson/Upload/english/Content/PDFs/English%20BEAWARE.pdf",
  bank_reply: "https://www.rbi.org.in/commonman/English/Scripts/FAQs.aspx?Id=3407",
  salary: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2193095",
  deposit: "https://www.pib.gov.in/newsite/PrintRelease.aspx?relid=191563",
  spam: "https://sancharsaathi.gov.in/sfc/",
} as const

export type RightsCardId = keyof typeof rightsSources

export const rightsCards = Object.keys(rightsSources) as RightsCardId[]

/** The day the pages above were read */
export const RIGHTS_CHECKED = "2026-12-26"

export function isRightsCard(id: string): id is RightsCardId {
  return id in rightsSources
}

export interface RightsCardText {
  title: string
  answer: string
  say: string
  where: string
}
