export function assetUrl(path: string): string {
  if (!path) return path
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  // Idempotent guard: never double-prefix BASE_URL (e.g., /Abasewana/Abasewana/...)
  if (path.startsWith(cleanBase)) return path
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  return `${cleanBase}${cleanPath}`
}
