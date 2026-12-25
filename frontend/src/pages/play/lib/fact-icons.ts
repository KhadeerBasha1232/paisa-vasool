import {
  RiBarChart2Line,
  RiBillLine,
  RiCalendarLine,
  RiChat3Line,
  RiDropLine,
  RiFileTextLine,
  RiGiftLine,
  RiHome4Line,
  RiImageLine,
  RiLightbulbLine,
  RiMailLine,
  RiMailSendLine,
  RiMapPinLine,
  RiMoneyRupeeCircleLine,
  RiSmartphoneLine,
  RiSpeedUpLine,
  RiTaxiLine,
  type RemixiconComponentType,
} from "@remixicon/react"

/** The icons that content files can name for a fact. */
const icons: Record<string, RemixiconComponentType> = {
  agreement: RiFileTextLine,
  photo: RiImageLine,
  tap: RiDropLine,
  bill: RiBillLine,
  route: RiMapPinLine,
  app: RiSmartphoneLine,
  auto: RiTaxiLine,
  cash: RiMoneyRupeeCircleLine,
  chat: RiChat3Line,
  home: RiHome4Line,
  calendar: RiCalendarLine,
  letter: RiMailSendLine,
  mail: RiMailLine,
  chart: RiBarChart2Line,
  speed: RiSpeedUpLine,
  gift: RiGiftLine,
}

export function factIcon(name: string) {
  return icons[name] ?? RiLightbulbLine
}
