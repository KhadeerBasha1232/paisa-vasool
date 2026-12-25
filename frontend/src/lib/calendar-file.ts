import { downloadFile } from "@/lib/share"

/** Commas, semicolons and line breaks have a meaning in calendar files. */
function escape(text: string) {
  return text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n")
}

/** Saves an all-day reminder that any calendar app can open. `day` is YYYY-MM-DD. */
export function saveReminder(day: string, title: string, notes: string) {
  const date = day.replaceAll("-", "")
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, "")
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Paisa Vasool//EN",
    "BEGIN:VEVENT",
    `UID:${now}-${date}@paisa-vasool`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${date}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(notes)}`,
    "BEGIN:VALARM",
    "TRIGGER:PT9H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  downloadFile(new Blob([lines.join("\r\n")], { type: "text/calendar" }), "reminder.ics")
}
