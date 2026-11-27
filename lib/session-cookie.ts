export function sessionCookieSecure(
  appUrl = process.env.NEXT_PUBLIC_APP_URL,
  production = process.env.NODE_ENV === 'production',
) {
  return appUrl ? new URL(appUrl).protocol === 'https:' : production;
}
