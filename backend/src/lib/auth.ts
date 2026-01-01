import type { Context } from 'hono'
import { setCookie } from 'hono/cookie'
import { sign } from 'hono/jwt'
import env from '@/env'

// Token expiration times (in seconds)
const ACCESS_TOKEN_EXPIRES_IN =
  env.NODE_ENV === 'development'
    ? 30 * 60 // 5 minutes for testing
    : 15 * 60 // 15 minutes for production

const REFRESH_TOKEN_EXPIRES_IN =
  env.NODE_ENV === 'development'
    ? 40 * 60 // 💡 10 minutes for development/testing
    : 7 * 24 * 60 * 60 // 7 days for production

// Helper function to generate tokens
export const generateTokens = async (userId: number) => {
  const now = Math.floor(Date.now() / 1000)
  const accessToken = await sign(
    { userId, iat: now, exp: now + ACCESS_TOKEN_EXPIRES_IN },
    env.JWT_SECRET
  )
  const refreshToken = await sign(
    { userId, iat: now, exp: now + REFRESH_TOKEN_EXPIRES_IN },
    env.JWT_REFRESH_SECRET
  )

  return { accessToken, refreshToken }
}

interface AuthTokens {
  accessToken: string
  refreshToken: string
}

const isProduction = env.NODE_ENV === 'production'

export const setAuthCookies = (c: Context, tokens: AuthTokens): void => {
  // Calculate the actual expiration date for the cookies based on JWT exp time
  const nowInMs = Date.now()

  const accessTokenExpiresAt = new Date(nowInMs + ACCESS_TOKEN_EXPIRES_IN * 1000)
  const refreshTokenExpiresAt = new Date(nowInMs + REFRESH_TOKEN_EXPIRES_IN * 1000)

  // Set access token cookie
  setCookie(c, 'accessToken', tokens.accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Strict',
    // maxAge: ACCESS_TOKEN_EXPIRES_IN, // 15 minutes (matches JWT exp)
    expires: accessTokenExpiresAt,
    path: '/',
  })

  // Set refresh token cookie - MATCHES generateTokens expiration
  setCookie(c, 'refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Strict',
    // maxAge: REFRESH_TOKEN_EXPIRES_IN, // 7 days (matches JWT exp)
    expires: refreshTokenExpiresAt,
    path: '/',
  })
}

export const clearAuthCookies = (c: Context): void => {
  setCookie(c, 'accessToken', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Strict',
    path: '/',
    maxAge: 0,
  })

  setCookie(c, 'refreshToken', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'Strict',
    path: '/',
    maxAge: 0,
  })
}
