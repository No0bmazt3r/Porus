type MastodonAccount = {
  id: string
  username: string
  display_name: string
  followers_count: number
  following_count: number
  statuses_count: number
  avatar: string
  url: string
}

type MastodonStatus = {
  id: string
  uri: string
  url: string
  replies_count: number
  reblogs_count: number
  favourites_count: number
}

export class MastodonAccountApiClient {
  async verifyCredentials(instanceUrl: string, accessToken: string): Promise<MastodonAccount> {
    const res = await fetch(`https://${instanceUrl}/api/v1/accounts/verify_credentials`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!res.ok) {
      throw new Error(`verify_credentials failed on ${instanceUrl}: ${res.status}`)
    }

    return res.json() as Promise<MastodonAccount>
  }

  async getStatus(instanceUrl: string, accessToken: string, statusId: string): Promise<MastodonStatus> {
    const res = await fetch(`https://${instanceUrl}/api/v1/statuses/${statusId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })

    if (!res.ok) {
      throw new Error(`getStatus failed on ${instanceUrl}: ${res.status}`)
    }

    return res.json() as Promise<MastodonStatus>
  }
}
