export function safeRedirectPath(value: string | null | undefined, fallback = '/') {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback
  if (
    value === '/'
    || value === '/me'
    || /^\/books\/[A-Za-z0-9_-]+\/learn(?:\?index=\d+)?$/.test(value)
    || /^\/words\/\d+$/.test(value)
  ) return value
  return fallback
}
