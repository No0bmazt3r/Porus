import { REDDIT_USER_AGENT } from './reddit-api.constants.js'

type RedditMe = {
  name: string         // username
  link_karma: number
  comment_karma: number
  total_karma: number
  icon_img: string
  created_utc: number
}

type RedditPost = {
  score: number
  upvote_ratio: number
  num_comments: number
  ups: number
  title: string
  subreddit: string
  permalink: string
  url: string
}

export class RedditAccountApiClient {
  async getMe(accessToken: string): Promise<RedditMe> {
    const res = await fetch('https://oauth.reddit.com/api/v1/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': REDDIT_USER_AGENT,
      },
    })

    if (!res.ok) {
      throw new Error(`Reddit /api/v1/me failed: ${res.status}`)
    }

    return res.json() as Promise<RedditMe>
  }

  async getPost(accessToken: string, postId: string): Promise<RedditPost> {
    const res = await fetch(`https://oauth.reddit.com/by_id/t3_${postId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': REDDIT_USER_AGENT,
      },
    })

    if (!res.ok) {
      throw new Error(`Reddit getPost failed for t3_${postId}: ${res.status}`)
    }

    const data = await res.json() as { data: { children: Array<{ data: RedditPost }> } }
    return data.data.children[0].data
  }
}
