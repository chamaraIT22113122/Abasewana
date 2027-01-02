/**
 * Resolves the canonical site base URL without hardcoding a mismatched domain.
 * Priority:
 * 1. `VITE_SITE_URL` build-time env var (e.g. https://abasewana.lk or https://user.github.io/Abasewana)
 * 2. Live runtime `window.location.origin + import.meta.env.BASE_URL`
 */
export function getSiteBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim()
  if (envUrl) {
    return envUrl.replace(/\/+$/, '')
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')
    return `${window.location.origin}${base}`
  }
  return ''
}

export function buildCanonicalUrl(pathname: string): string {
  const base = getSiteBaseUrl()
  const cleanPath = pathname === '/' ? '/' : `/${pathname.replace(/^\/+/, '')}`
  if (!base) return cleanPath
  return cleanPath === '/' ? `${base}/` : `${base}${cleanPath}`
}

export function buildAbsoluteAssetUrl(relativePath: string): string {
  if (/^https?:\/\//i.test(relativePath)) return relativePath
  const base = getSiteBaseUrl()
  const clean = relativePath.replace(/^\.?\//, '')
  const basePath = (import.meta.env.BASE_URL || '/').replace(/^\/+|\/+$/g, '')
  const withoutDuplicateBase =
    basePath && clean.startsWith(`${basePath}/`) ? clean.slice(basePath.length + 1) : clean
  return base ? `${base}/${withoutDuplicateBase}` : `/${withoutDuplicateBase}`
}
