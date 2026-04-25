import { prisma } from '../shared/prisma.js'

import { MediaRepository } from '../modules/media/media.repository.js'
import { MediaService } from '../modules/media/media.service.js'
import { MinioClient } from '../modules/media/minio.client.js'
import { LibraryRepository } from '../modules/library/library.repository.js'
import { LibraryService } from '../modules/library/library.service.js'
import { SchedulerRepository } from '../modules/scheduler/scheduler.repository.js'
import { AnalyticsService } from '../modules/analytics/analytics.service.js'
import { NotificationsRepository } from '../modules/notifications/notifications.repository.js'
import { NotificationsService } from '../modules/notifications/notifications.service.js'

import { InstagramRepository } from '../modules/instagram/instagram.repository.js'
import { InstagramClient } from '../modules/instagram/instagram.client.js'
import { InstagramService } from '../modules/instagram/instagram.service.js'
import { InstagramAnalyticsService } from '../modules/instagram/instagram-analytics.service.js'
import { InstagramTokenRefreshService } from '../modules/instagram/instagram-token-refresh.service.js'

import { BlueskyRepository } from '../modules/bluesky/bluesky.repository.js'
import { BlueskyClient } from '../modules/bluesky/bluesky.client.js'
import { BlueskyService } from '../modules/bluesky/bluesky.service.js'
import { BlueskyAnalyticsService } from '../modules/bluesky/bluesky-analytics.service.js'
import { BlueskyTokenRefreshService } from '../modules/bluesky/bluesky-token-refresh.service.js'

import { MastodonRepository } from '../modules/mastodon/mastodon.repository.js'
import { MastodonClient } from '../modules/mastodon/mastodon.client.js'
import { MastodonService } from '../modules/mastodon/mastodon.service.js'
import { MastodonAnalyticsService } from '../modules/mastodon/mastodon-analytics.service.js'
import { MastodonTokenRefreshService } from '../modules/mastodon/mastodon-token-refresh.service.js'

import { RedditRepository } from '../modules/reddit/reddit.repository.js'
import { RedditClient } from '../modules/reddit/reddit.client.js'
import { RedditService } from '../modules/reddit/reddit.service.js'
import { RedditAnalyticsService } from '../modules/reddit/reddit-analytics.service.js'
import { RedditTokenRefreshService } from '../modules/reddit/reddit-token-refresh.service.js'

import { TumblrRepository } from '../modules/tumblr/tumblr.repository.js'
import { TumblrClient } from '../modules/tumblr/tumblr.client.js'
import { TumblrService } from '../modules/tumblr/tumblr.service.js'
import { TumblrAnalyticsService } from '../modules/tumblr/tumblr-analytics.service.js'
import { TumblrTokenRefreshService } from '../modules/tumblr/tumblr-token-refresh.service.js'

import { PinterestRepository } from '../modules/pinterest/pinterest.repository.js'
import { PinterestClient } from '../modules/pinterest/pinterest.client.js'
import { PinterestService } from '../modules/pinterest/pinterest.service.js'
import { PinterestAnalyticsService } from '../modules/pinterest/pinterest-analytics.service.js'
import { PinterestTokenRefreshService } from '../modules/pinterest/pinterest-token-refresh.service.js'

import { YoutubeRepository } from '../modules/youtube/youtube.repository.js'
import { YoutubeClient } from '../modules/youtube/youtube.client.js'
import { YoutubeService } from '../modules/youtube/youtube.service.js'
import { YoutubeAnalyticsService } from '../modules/youtube/youtube-analytics.service.js'
import { YoutubeTokenRefreshService } from '../modules/youtube/youtube-token-refresh.service.js'

import { FacebookRepository } from '../modules/facebook/facebook.repository.js'
import { FacebookClient } from '../modules/facebook/facebook.client.js'
import { FacebookService } from '../modules/facebook/facebook.service.js'
import { FacebookAnalyticsService } from '../modules/facebook/facebook-analytics.service.js'
import { FacebookTokenRefreshService } from '../modules/facebook/facebook-token-refresh.service.js'

import { PublishStrategyRegistry } from '../workers/strategies/strategy.registry.js'
import { InstagramPublishStrategy } from '../workers/strategies/instagram.strategy.js'
import { BlueskyPublishStrategy } from '../workers/strategies/bluesky.strategy.js'
import { MastodonPublishStrategy } from '../workers/strategies/mastodon.strategy.js'
import { RedditPublishStrategy } from '../workers/strategies/reddit.strategy.js'
import { TumblrPublishStrategy } from '../workers/strategies/tumblr.strategy.js'
import { PinterestPublishStrategy } from '../workers/strategies/pinterest.strategy.js'
import { YoutubePublishStrategy } from '../workers/strategies/youtube.strategy.js'
import { FacebookPublishStrategy } from '../workers/strategies/facebook.strategy.js'

type PlatformBundle<R, C, S, A, T> = {
  repository: R
  client: C
  service: S
  analyticsService: A
  tokenRefreshService: T
}

export type Container = {
  prisma: typeof prisma

  minioClient: MinioClient
  mediaRepository: MediaRepository
  mediaService: MediaService
  libraryRepository: LibraryRepository
  libraryService: LibraryService
  schedulerRepository: SchedulerRepository
  analyticsService: AnalyticsService
  notificationsRepository: NotificationsRepository
  notificationsService: NotificationsService

  instagram: PlatformBundle<
    InstagramRepository,
    InstagramClient,
    InstagramService,
    InstagramAnalyticsService,
    InstagramTokenRefreshService
  >
  bluesky: PlatformBundle<
    BlueskyRepository,
    BlueskyClient,
    BlueskyService,
    BlueskyAnalyticsService,
    BlueskyTokenRefreshService
  >
  mastodon: PlatformBundle<
    MastodonRepository,
    MastodonClient,
    MastodonService,
    MastodonAnalyticsService,
    MastodonTokenRefreshService
  >
  reddit: PlatformBundle<
    RedditRepository,
    RedditClient,
    RedditService,
    RedditAnalyticsService,
    RedditTokenRefreshService
  >
  tumblr: PlatformBundle<
    TumblrRepository,
    TumblrClient,
    TumblrService,
    TumblrAnalyticsService,
    TumblrTokenRefreshService
  >
  pinterest: PlatformBundle<
    PinterestRepository,
    PinterestClient,
    PinterestService,
    PinterestAnalyticsService,
    PinterestTokenRefreshService
  >
  youtube: PlatformBundle<
    YoutubeRepository,
    YoutubeClient,
    YoutubeService,
    YoutubeAnalyticsService,
    YoutubeTokenRefreshService
  >
  facebook: PlatformBundle<
    FacebookRepository,
    FacebookClient,
    FacebookService,
    FacebookAnalyticsService,
    FacebookTokenRefreshService
  >

  publishStrategyRegistry: PublishStrategyRegistry
}

let cached: Container | null = null

export function getContainer(): Container {
  if (cached) return cached
  cached = buildContainer()
  return cached
}

function buildContainer(): Container {
  const minioClient = new MinioClient()
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(minioClient, mediaRepository)
  const libraryRepository = new LibraryRepository()
  const libraryService = new LibraryService(libraryRepository, mediaRepository)
  const schedulerRepository = new SchedulerRepository()
  const notificationsRepository = new NotificationsRepository()
  const notificationsService = new NotificationsService(notificationsRepository)

  const instagramRepository = new InstagramRepository()
  const instagramClient = new InstagramClient()
  const instagram: Container['instagram'] = {
    repository: instagramRepository,
    client: instagramClient,
    service: new InstagramService(instagramRepository, instagramClient),
    analyticsService: new InstagramAnalyticsService(instagramRepository, instagramClient),
    tokenRefreshService: new InstagramTokenRefreshService(instagramRepository, instagramClient),
  }

  const blueskyRepository = new BlueskyRepository()
  const blueskyClient = new BlueskyClient()
  const bluesky: Container['bluesky'] = {
    repository: blueskyRepository,
    client: blueskyClient,
    service: new BlueskyService(blueskyRepository, blueskyClient),
    analyticsService: new BlueskyAnalyticsService(blueskyRepository, blueskyClient),
    tokenRefreshService: new BlueskyTokenRefreshService(blueskyRepository, blueskyClient),
  }

  const mastodonRepository = new MastodonRepository()
  const mastodonClient = new MastodonClient()
  const mastodon: Container['mastodon'] = {
    repository: mastodonRepository,
    client: mastodonClient,
    service: new MastodonService(mastodonRepository, mastodonClient),
    analyticsService: new MastodonAnalyticsService(mastodonRepository, mastodonClient),
    tokenRefreshService: new MastodonTokenRefreshService(mastodonRepository),
  }

  const redditRepository = new RedditRepository()
  const redditClient = new RedditClient()
  const reddit: Container['reddit'] = {
    repository: redditRepository,
    client: redditClient,
    service: new RedditService(redditRepository, redditClient),
    analyticsService: new RedditAnalyticsService(redditRepository, redditClient),
    tokenRefreshService: new RedditTokenRefreshService(redditRepository),
  }

  const tumblrRepository = new TumblrRepository()
  const tumblrClient = new TumblrClient()
  const tumblr: Container['tumblr'] = {
    repository: tumblrRepository,
    client: tumblrClient,
    service: new TumblrService(tumblrRepository, tumblrClient),
    analyticsService: new TumblrAnalyticsService(tumblrRepository, tumblrClient),
    tokenRefreshService: new TumblrTokenRefreshService(tumblrRepository),
  }

  const pinterestRepository = new PinterestRepository()
  const pinterestClient = new PinterestClient()
  const pinterest: Container['pinterest'] = {
    repository: pinterestRepository,
    client: pinterestClient,
    service: new PinterestService(pinterestRepository, pinterestClient),
    analyticsService: new PinterestAnalyticsService(pinterestRepository, pinterestClient),
    tokenRefreshService: new PinterestTokenRefreshService(pinterestRepository),
  }

  const youtubeRepository = new YoutubeRepository()
  const youtubeClient = new YoutubeClient()
  const youtube: Container['youtube'] = {
    repository: youtubeRepository,
    client: youtubeClient,
    service: new YoutubeService(youtubeRepository, youtubeClient),
    analyticsService: new YoutubeAnalyticsService(youtubeRepository, youtubeClient),
    tokenRefreshService: new YoutubeTokenRefreshService(youtubeRepository),
  }

  const facebookRepository = new FacebookRepository()
  const facebookClient = new FacebookClient()
  const facebook: Container['facebook'] = {
    repository: facebookRepository,
    client: facebookClient,
    service: new FacebookService(facebookRepository, facebookClient),
    analyticsService: new FacebookAnalyticsService(facebookRepository, facebookClient),
    tokenRefreshService: new FacebookTokenRefreshService(facebookRepository),
  }

  const analyticsService = new AnalyticsService(prisma, instagram.analyticsService)

  const publishStrategyRegistry = new PublishStrategyRegistry()
  publishStrategyRegistry.register('instagram', new InstagramPublishStrategy(instagram.service))
  publishStrategyRegistry.register('bluesky', new BlueskyPublishStrategy(bluesky.service))
  publishStrategyRegistry.register('mastodon', new MastodonPublishStrategy(mastodon.service))
  publishStrategyRegistry.register('reddit', new RedditPublishStrategy(reddit.service))
  publishStrategyRegistry.register('tumblr', new TumblrPublishStrategy(tumblr.service, tumblr.repository))
  publishStrategyRegistry.register(
    'pinterest',
    new PinterestPublishStrategy(pinterest.service, pinterest.repository, pinterest.client)
  )
  publishStrategyRegistry.register('youtube', new YoutubePublishStrategy(youtube.service))
  publishStrategyRegistry.register('facebook', new FacebookPublishStrategy(facebook.service))

  return {
    prisma,
    minioClient,
    mediaRepository,
    mediaService,
    libraryRepository,
    libraryService,
    schedulerRepository,
    analyticsService,
    notificationsRepository,
    notificationsService,
    instagram,
    bluesky,
    mastodon,
    reddit,
    tumblr,
    pinterest,
    youtube,
    facebook,
    publishStrategyRegistry,
  }
}
