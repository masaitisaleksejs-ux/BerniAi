import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow, parseISO } from "date-fns"
import { lv } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, fmt = "d. MMMM yyyy") {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, fmt, { locale: lv })
}

export function formatRelative(date: string | Date) {
  const d = typeof date === "string" ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true, locale: lv })
}

export function getAge(birthDate: string) {
  const birth = parseISO(birthDate)
  const now = new Date()
  let years = now.getFullYear() - birth.getFullYear()
  let months = now.getMonth() - birth.getMonth()
  if (months < 0) {
    years--
    months += 12
  }
  if (years === 0) return `${months} mēn.`
  if (months === 0) return `${years} g.`
  return `${years} g. ${months} mēn.`
}

export function getInitials(name: string, surname?: string) {
  if (surname) return `${name[0]}${surname[0]}`.toUpperCase()
  const parts = name.split(" ")
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[āàáâ]/g, "a")
    .replace(/[čć]/g, "c")
    .replace(/[ēèéê]/g, "e")
    .replace(/[ģ]/g, "g")
    .replace(/[ī]/g, "i")
    .replace(/[ķ]/g, "k")
    .replace(/[ļ]/g, "l")
    .replace(/[ņ]/g, "n")
    .replace(/[š]/g, "s")
    .replace(/[ū]/g, "u")
    .replace(/[ž]/g, "z")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export function truncate(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + "…"
}

export const OBSERVATION_CATEGORIES = [
  "Sociālā un emocionālā attīstība",
  "Kognitīvā attīstība",
  "Valodas attīstība",
  "Fiziskā attīstība",
  "Radošā darbība",
  "Pašapkalpošanās prasmes",
  "Matemātiskā domāšana",
  "Dabaszinātņu izpratne",
] as const

export const TALENT_TRAITS = [
  "Mākslinieciskais talants",
  "Muzikālais talants",
  "Fiziski aktīvs",
  "Valodas dāvana",
  "Matemātiskā domāšana",
  "Sociālā vadība",
  "Radošā iztēle",
  "Empātija un rūpēšanās",
  "Zinātkāre un pētniecība",
  "Tehnoloģiskā apdāvinātība",
] as const

export const DEVELOPMENT_DIRECTIONS = [
  "Emocionālā regulācija",
  "Sociālā saskarsme",
  "Valodas bagātināšana",
  "Motorikas attīstība",
  "Koncentrēšanās spējas",
  "Pašapziņas veidošana",
  "Radošuma veicināšana",
  "Loģiskā domāšana",
  "Patstāvība",
  "Sadarbības prasmes",
] as const

export const CATEGORY_COLORS: Record<string, string> = {
  "Sociālā un emocionālā attīstība": "#ff8fab",
  "Kognitīvā attīstība": "#7c6af7",
  "Valodas attīstība": "#74c0fc",
  "Fiziskā attīstība": "#6ecfb5",
  "Radošā darbība": "#ffb997",
  "Pašapkalpošanās prasmes": "#ffd43b",
  "Matemātiskā domāšana": "#a78bfa",
  "Dabaszinātņu izpratne": "#4ade80",
}

export const TALENT_EMOJIS: Record<string, string> = {
  "Mākslinieciskais talants": "🎨",
  "Muzikālais talants": "🎵",
  "Fiziski aktīvs": "⚡",
  "Valodas dāvana": "💬",
  "Matemātiskā domāšana": "🔢",
  "Sociālā vadība": "👑",
  "Radošā iztēle": "✨",
  "Empātija un rūpēšanās": "💖",
  "Zinātkāre un pētniecība": "🔍",
  "Tehnoloģiskā apdāvinātība": "🤖",
}
