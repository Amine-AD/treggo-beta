import bcrypt from 'bcrypt'
import { eq, or } from 'drizzle-orm'
import * as HttpStatusCodes from '@/constants/http-status-codes'
import { MESSAGES } from '@/constants/messages-descriptions'
import db from '@/db'
import { users } from '@/db/schema'
import { selectUserSchema } from '@/db/schemas/user-schemas'
import { clearAuthCookies, generateTokens, setAuthCookies } from '@/lib/auth'
import type { AppRouteHandler } from '@/lib/types'
import type { GetCurrentUserRoute, LoginRoute, LogoutRoute, RefreshTokenRoute } from './auth.routes'

// Get current user handler
export const getCurrentUser: AppRouteHandler<GetCurrentUserRoute> = async (c) => {
  try {
    const payload = c.get('jwtPayload') as { userId: number; exp: number; iat: number }

    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.userId),
    })

    // User not found in database
    if (!user) {
      // Clear cookies
      clearAuthCookies(c)
      return c.json(
        {
          message: MESSAGES.AUTH.USER_NOT_FOUND,
          success: false,
        },
        HttpStatusCodes.NOT_FOUND
      )
    }

    // Check if user account is active
    if (!user?.isActive) {
      // Clear cookies
      clearAuthCookies(c)
      return c.json(
        {
          message: MESSAGES.AUTH.ACCOUNT_DENIED,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    const { password: _, ...userWithoutPassword } = user

    const validatedUser = selectUserSchema.parse(userWithoutPassword)

    return c.json({ user: validatedUser }, HttpStatusCodes.OK)
  } catch (error) {
    console.error('Unexpected error during fetching current user:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

// Login handler
export const login: AppRouteHandler<LoginRoute> = async (c) => {
  try {
    const { identifier, password } = c.req.valid('json')

    // Find user by email or phone number
    const user = await db.query.users.findFirst({
      where: or(eq(users.email, identifier), eq(users.phoneNumber, identifier)),
    })

    // User not found - use generic message for security
    if (!user) {
      return c.json(
        {
          message: MESSAGES.AUTH.INVALID_CREDENTIALS,
          success: false,
        },
        HttpStatusCodes.UNAUTHORIZED
      )
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return c.json(
        {
          message: MESSAGES.AUTH.INVALID_CREDENTIALS,
          success: false,
        },
        HttpStatusCodes.UNAUTHORIZED
      )
    }

    if (!user?.isActive) {
      return c.json(
        {
          message: MESSAGES.AUTH.ACCOUNT_DENIED,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    // Generate tokens
    const { accessToken, refreshToken } = await generateTokens(user.id)

    // Update last login
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id))

    // Set HTTP-only cookies for tokens
    setAuthCookies(c, { accessToken, refreshToken })

    return c.json(
      {
        message: MESSAGES.AUTH.LOGIN_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    console.error('Unexpected error during login:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

// Logout handler
export const logout: AppRouteHandler<LogoutRoute> = (c) => {
  try {
    clearAuthCookies(c)

    return c.json(
      {
        message: MESSAGES.AUTH.LOGOUT_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    // Catch any unexpected errors
    console.error('Unexpected error during logout:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

// Refresh token handler
export const refreshTokenFn: AppRouteHandler<RefreshTokenRoute> = async (c) => {
  try {
    // 1. Get the payload from the current (old) Refresh Token, verified by middleware
    const payload = c.get('jwtPayload') as { userId: number; exp: number; iat: number }

    if (!payload?.userId) {
      clearAuthCookies(c)
      return c.json(
        {
          message: MESSAGES.AUTH.UNAUTHORIZED,
          success: false,
        },
        HttpStatusCodes.UNAUTHORIZED
      )
    }

    // 2. Get user data and perform necessary checks (isActive)
    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.userId),
    })

    if (!user?.isActive) {
      // Clear cookies if account is deactivated
      clearAuthCookies(c)
      return c.json(
        {
          message: MESSAGES.AUTH.ACCOUNT_DENIED,
          success: false,
        },
        HttpStatusCodes.FORBIDDEN
      )
    }

    // 3. Generate new Token and Refresh Token
    const { accessToken, refreshToken } = await generateTokens(user.id)

    // 4. Set HTTP-only cookies: New Access Token, EXISTING Refresh Token
    setAuthCookies(c, { accessToken, refreshToken })

    return c.json(
      {
        message: MESSAGES.AUTH.TOKEN_REFRESH_SUCCESS,
        success: true,
      },
      HttpStatusCodes.OK
    )
  } catch (error) {
    // Catch any unexpected errors
    console.error('Unexpected error during refresh token:', error)
    return c.json(
      {
        message: MESSAGES.COMMON.SERVER_ERROR,
        success: false,
      },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

// // Change password handler
// export const changePassword: AppRouteHandler<ChangePasswordRoute> = async c => {
//   const { currentPassword, newPassword, confirmPassword } = c.req.valid('json')

//   // You'll need to implement middleware to get the current user
//   // For now, assuming userId is available in context
//   const userId = c.get('userId') // This would come from auth middleware

//   if (!userId) {
//     return c.json(
//       {
//         success: false,
//         error: 'Unauthorized',
//       },
//       HttpStatusCodes.UNAUTHORIZED,
//     )
//   }

//   // Get user
//   const user = await db
//     .select()
//     .from(users)
//     .where(eq(users.id, userId))
//     .limit(1)
//     .then(rows => rows[0])

//   if (!user) {
//     return c.json(
//       {
//         success: false,
//         error: 'User not found',
//       },
//       HttpStatusCodes.NOT_FOUND,
//     )
//   }

//   // Verify current password
//   const isCurrentPasswordValid = await bcrypt.compare(
//     currentPassword,
//     user.password,
//   )
//   if (!isCurrentPasswordValid) {
//     return c.json(
//       {
//         success: false,
//         error: 'Current password is incorrect',
//       },
//       HttpStatusCodes.BAD_REQUEST,
//     )
//   }

//   // Hash new password
//   const hashedNewPassword = await bcrypt.hash(newPassword, 10)

//   // Update password
//   await db
//     .update(users)
//     .set({
//       password: hashedNewPassword,
//       isPasswordTemp: false,
//     })
//     .where(eq(users.id, userId))

//   // Invalidate all sessions for this user
//   await db
//     .update(sessions)
//     .set({ isActive: false })
//     .where(eq(sessions.userId, userId))

//   return c.json({
//     success: true,
//     message: 'Password changed successfully',
//   })
// }

// // Request password reset handler
// export const requestPasswordReset: AppRouteHandler<
//   RequestPasswordResetRoute
// > = async c => {
//   const { identifier } = c.req.valid('json')

//   try {
//     // Find user by email or phone
//     const user = await db
//       .select()
//       .from(users)
//       .where(or(eq(users.email, identifier), eq(users.phoneNumber, identifier)))
//       .limit(1)
//       .then(rows => rows[0])

//     if (!user) {
//       return c.json(
//         {
//           success: false,
//           error: 'User not found',
//         },
//         HttpStatusCodes.NOT_FOUND,
//       )
//     }

//     // Generate reset token
//     const resetToken = nanoid(32)
//     const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

//     // Save reset token
//     await db.insert(passwordResetTokens).values({
//       userId: user.id,
//       token: resetToken,
//       expiresAt,
//     })

//     // Here you would send email/SMS with reset link
//     // For now, just return success
//     console.log(`Password reset token for ${identifier}: ${resetToken}`)

//     return c.json({
//       success: true,
//       message: 'Password reset instructions sent',
//     })
//   } catch (error) {
//     console.error('Request password reset error:', error)
//     return c.json(
//       {
//         success: false,
//         error: 'Internal server error',
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR,
//     )
//   }
// }

// // Reset password handler
// export const resetPassword: AppRouteHandler<ResetPasswordRoute> = async c => {
//   const { token, newPassword } = c.req.valid('json')

//   try {
//     // Find valid reset token
//     const resetToken = await db
//       .select()
//       .from(passwordResetTokens)
//       .where(eq(passwordResetTokens.token, token))
//       .limit(1)
//       .then(rows => rows[0])

//     if (!resetToken || resetToken.expiresAt < new Date()) {
//       return c.json(
//         {
//           success: false,
//           error: 'Invalid or expired token',
//         },
//         HttpStatusCodes.BAD_REQUEST,
//       )
//     }

//     // Hash new password
//     const hashedPassword = await bcrypt.hash(newPassword, 10)

//     // Update password
//     await db
//       .update(users)
//       .set({
//         password: hashedPassword,
//         isPasswordTemp: false,
//       })
//       .where(eq(users.id, resetToken.userId))

//     // Delete reset token
//     await db
//       .delete(passwordResetTokens)
//       .where(eq(passwordResetTokens.id, resetToken.id))

//     // Invalidate all sessions for this user
//     await db
//       .update(sessions)
//       .set({ isActive: false })
//       .where(eq(sessions.userId, resetToken.userId))

//     return c.json({
//       success: true,
//       message: 'Password reset successfully',
//     })
//   } catch (error) {
//     console.error('Reset password error:', error)
//     return c.json(
//       {
//         success: false,
//         error: 'Internal server error',
//       },
//       HttpStatusCodes.INTERNAL_SERVER_ERROR,
//     )
//   }
// }
