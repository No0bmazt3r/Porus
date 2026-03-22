export type UserPlan = 'free' | 'pro' | 'enterprise'

type AuthUserLike = {
  role?: string[]
} | null | undefined

export function resolveUserPlan(user: AuthUserLike): UserPlan {
  const roles = (user?.role ?? []).map((value) => value.toLowerCase())

  if (roles.some((role) => role.includes('enterprise') || role.includes('business'))) {
    return 'enterprise'
  }

  if (roles.some((role) => role.includes('pro') || role.includes('paid') || role.includes('premium'))) {
    return 'pro'
  }

  return 'free'
}

export function isPaidPlan(plan: UserPlan): boolean {
  return plan === 'pro' || plan === 'enterprise'
}
