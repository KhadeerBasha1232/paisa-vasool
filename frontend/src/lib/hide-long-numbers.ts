/** Hides anything that could be a phone, card or account number, like the server does. */
export function hideLongNumbers(text: string) {
  return text.replace(/\d(?:[\s,.-]*\d){7,}/g, "•••")
}
