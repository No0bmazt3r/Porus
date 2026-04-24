export type Oauth2TokenResponse = {
  access_token: string
  refresh_token?: string
  expires_in?: number
  scope?: string
  token_type?: string
}

export type BuildAuthUrlInput = {
  authorizeEndpoint: string
  clientId: string
  redirectUri: string
  scope: string
  state: string
  responseType?: string
  extraParams?: Record<string, string>
}

export function buildOauth2AuthUrl(input: BuildAuthUrlInput): string {
  const params = new URLSearchParams({
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    scope: input.scope,
    state: input.state,
    response_type: input.responseType ?? 'code',
    ...input.extraParams,
  })

  return `${input.authorizeEndpoint}?${params.toString()}`
}

export type ExchangeCodeInput = {
  tokenEndpoint: string
  clientId: string
  clientSecret: string
  redirectUri: string
  code: string
  scope?: string
  authMethod?: 'basic' | 'body'
  extraHeaders?: Record<string, string>
  extraBody?: Record<string, string>
}

export async function exchangeOauth2Code(input: ExchangeCodeInput): Promise<Oauth2TokenResponse> {
  const { headers, body } = buildTokenRequest({
    authMethod: input.authMethod ?? 'basic',
    clientId: input.clientId,
    clientSecret: input.clientSecret,
    extraHeaders: input.extraHeaders,
    bodyParams: {
      grant_type: 'authorization_code',
      code: input.code,
      redirect_uri: input.redirectUri,
      ...(input.scope ? { scope: input.scope } : {}),
      ...input.extraBody,
    },
  })

  const res = await fetch(input.tokenEndpoint, { method: 'POST', headers, body })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`OAuth2 token exchange failed: ${res.status} ${text}`)
  }
  return res.json() as Promise<Oauth2TokenResponse>
}

export type RefreshTokenInput = {
  tokenEndpoint: string
  clientId: string
  clientSecret: string
  refreshToken: string
  scope?: string
  authMethod?: 'basic' | 'body'
  extraHeaders?: Record<string, string>
  extraBody?: Record<string, string>
}

export async function refreshOauth2Token(input: RefreshTokenInput): Promise<Oauth2TokenResponse> {
  const { headers, body } = buildTokenRequest({
    authMethod: input.authMethod ?? 'basic',
    clientId: input.clientId,
    clientSecret: input.clientSecret,
    extraHeaders: input.extraHeaders,
    bodyParams: {
      grant_type: 'refresh_token',
      refresh_token: input.refreshToken,
      ...(input.scope ? { scope: input.scope } : {}),
      ...input.extraBody,
    },
  })

  const res = await fetch(input.tokenEndpoint, { method: 'POST', headers, body })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`OAuth2 token refresh failed: ${res.status} ${text}`)
  }
  return res.json() as Promise<Oauth2TokenResponse>
}

function buildTokenRequest(input: {
  authMethod: 'basic' | 'body'
  clientId: string
  clientSecret: string
  extraHeaders?: Record<string, string>
  bodyParams: Record<string, string>
}): { headers: Record<string, string>; body: string } {
  const headers: Record<string, string> = {
    'Content-Type': 'application/x-www-form-urlencoded',
    ...input.extraHeaders,
  }
  const bodyParams = { ...input.bodyParams }

  if (input.authMethod === 'basic') {
    const credentials = Buffer.from(`${input.clientId}:${input.clientSecret}`).toString('base64')
    headers.Authorization = `Basic ${credentials}`
  } else {
    bodyParams.client_id = input.clientId
    bodyParams.client_secret = input.clientSecret
  }

  return { headers, body: new URLSearchParams(bodyParams).toString() }
}
