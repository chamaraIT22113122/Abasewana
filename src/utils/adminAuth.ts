const ADMIN_HASH_STORAGE_KEY = 'abasewana_admin_passcode_hash_v1'
const ADMIN_SESSION_KEY = 'abasewana_admin_session_v1'
const ADMIN_LOCKOUT_KEY = 'abasewana_admin_lockout_v1'

const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_DURATION_MS = 60_000

interface LockoutState {
  attempts: number
  lockedUntil: number
}

/**
 * Computes a SHA-256 hex digest using the browser's Web Crypto API.
 * Never stores or compares plaintext passcodes.
 */
export async function hashPasscode(passcode: string): Promise<string> {
  const normalized = passcode.trim()
  const encoder = new TextEncoder()
  const data = encoder.encode(`abasewana::admin::${normalized}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Returns the configured SHA-256 admin passcode hash from either:
 * 1. Build-time environment variable `VITE_ADMIN_PIN_HASH` (recommended for production)
 * 2. Owner-configured localStorage hash (set via first-time setup or Admin Settings)
 */
export function getConfiguredAdminHash(): string | null {
  try {
    const localHash = localStorage.getItem(ADMIN_HASH_STORAGE_KEY)
    if (localHash && /^[a-f0-9]{64}$/i.test(localHash)) {
      return localHash.toLowerCase()
    }
  } catch {
    // ignore storage errors
  }

  const envHash = (import.meta.env.VITE_ADMIN_PIN_HASH as string | undefined)?.trim()
  if (envHash && /^[a-f0-9]{64}$/i.test(envHash)) {
    return envHash.toLowerCase()
  }

  return null
}

export function isAdminConfigured(): boolean {
  return getConfiguredAdminHash() !== null
}

export async function setAdminPasscode(newPasscode: string): Promise<void> {
  const hash = await hashPasscode(newPasscode)
  localStorage.setItem(ADMIN_HASH_STORAGE_KEY, hash)
}

export async function verifyAdminPasscode(input: string): Promise<boolean> {
  const expected = getConfiguredAdminHash()
  if (!expected) return false
  const candidate = await hashPasscode(input)
  return candidate === expected
}

export function isAdminSessionActive(): boolean {
  try {
    const expected = getConfiguredAdminHash()
    if (!expected) return false
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === expected.slice(0, 16)
  } catch {
    return false
  }
}

export function startAdminSession(): void {
  try {
    const expected = getConfiguredAdminHash()
    if (expected) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, expected.slice(0, 16))
    }
  } catch {
    // ignore
  }
}

export function endAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY)
  } catch {
    // ignore
  }
}

export function getLockoutRemainingSeconds(): number {
  try {
    const raw = sessionStorage.getItem(ADMIN_LOCKOUT_KEY)
    if (!raw) return 0
    const state = JSON.parse(raw) as LockoutState
    const remaining = state.lockedUntil - Date.now()
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0
  } catch {
    return 0
  }
}

export function recordFailedAttempt(): { attempts: number; lockedSeconds: number } {
  try {
    const raw = sessionStorage.getItem(ADMIN_LOCKOUT_KEY)
    const prev: LockoutState = raw ? (JSON.parse(raw) as LockoutState) : { attempts: 0, lockedUntil: 0 }
    const attempts = prev.attempts + 1
    const lockedUntil = attempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0
    const next: LockoutState = {
      attempts: attempts >= MAX_FAILED_ATTEMPTS ? 0 : attempts,
      lockedUntil,
    }
    sessionStorage.setItem(ADMIN_LOCKOUT_KEY, JSON.stringify(next))
    return {
      attempts,
      lockedSeconds: lockedUntil > 0 ? Math.ceil(LOCKOUT_DURATION_MS / 1000) : 0,
    }
  } catch {
    return { attempts: 1, lockedSeconds: 0 }
  }
}

export function clearFailedAttempts(): void {
  try {
    sessionStorage.removeItem(ADMIN_LOCKOUT_KEY)
  } catch {
    // ignore
  }
}
