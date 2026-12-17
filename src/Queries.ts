export const HEROHERO_GRAPHQL_URL = "https://svc-prod.herohero.co/graphql/";

export const DEFAULT_HEROHERO_HEADERS: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
    "X-Device-Id": "72857gxgQvUXdnsOB-vMr",
    "x-graphql-client-name": "graphql-request",
    "x-graphql-client-version": "6.1.0",
};

const FRAGMENT_USER_TIER = `
fragment UserTier on Tier {
  id
  currency
  priceCents
}`;

const FRAGMENT_IMAGE_ASSET = `
fragment ImageAsset on ImageAsset {
  url
  width
  height
  hidden
}`;

const FRAGMENT_SUBSCRIBE_CREATOR = `
fragment SubscribeModalCreator on User {
  id
  name
  path
  subscribable
  hasBlockedMe
  paymentMethods
  bundleIds
  analytics {
    facebookPixelId
    tiktokPixelId
    googleAdsConversionId
    googleAdsConversionLabel
    ga4Stream
    leadHub
  }
  isFollowing
}`;

const FRAGMENT_PREVIEW_ASSETS = `
fragment PreviewPostAssets on PreviewContentPost {
  assets {
    ...PostPreviewAssetFields
  }
}

fragment PostPreviewAssetFields on PostPreviewAsset {
  __typename
  ... on PostPreviewImageAsset {
    url
    width
    height
    isInlined
  }
  ... on PostPreviewGjirafaAsset {
    previewAnimatedUrl
    previewStaticUrl
    duration
    previewGjirafaAssetType: type
    width
    height
    thumbnailUrl
    thumbnailBlurhash
    isDuplicateAudio
    thumbnail {
      url
      width
      height
    }
  }
  ... on PostPreviewDocumentAsset {
    name
    previewDocumentType: type
    thumbnailUrl
    thumbnail {
      url
      width
      height
    }
  }
  ... on PostPreviewGjirafaLiveAsset {
    thumbnailUrl
    thumbnail {
      url
      width
      height
    }
  }
  ... on PostPreviewYoutubeAsset {
    thumbnailUrl
    thumbnail {
      url
      width
      height
    }
  }
}`;

const FRAGMENT_GJIRAFA_ASSET = `
fragment GjirafaAsset on PostGjirafaAsset {
  thumbnailUrl
  thumbnailBlurhash
  thumbnail {
    url
    width
    height
  }
  previewStaticUrl
  previewAnimatedUrl
  duration
  hasVideo
  isDuplicateAudio
  gjirafaId
  width
  height
  status
  progressTillReadiness
  progressTillCompleteness
  videoStreamUrl
  timestamp
  audioStreamUrl
  audioStaticUrl
}`;

const FRAGMENT_POLL = `
fragment PostCompleteContentPoll on Poll {
  id
  deadline
  options {
    id
    title
    voteCount
    hasVotedFor
  }
}`;

export const QUERY_ACTIVE_SESSION_USER = `
query ActiveSessionUser {
  viewer {
    id
    currency
    role
    createdAt
    path
    name
    email
    language
    exploreEligible
    hasVerifiedEmail
    avatarVariant
    image {
      ...ImageAsset
    }
    hasRssFeed
    livestream {
      streamUrl
      streamKey
    }
    categories {
      ...CategoryFragment
    }
    isOfAge
    counts {
      pendingRequests
      supporters
      posts
      invoices
    }
    profileType
    hasSpotifyExport
    tierMonthly {
      priceCents
      currency
    }
    tierYearly {
      priceCents
      currency
    }
    discord {
      id
      guildId
    }
    hasSpotifyConnection
    lastChargeFailedAt
    verified
    companies {
      company {
        name
        country
        iban
        companyType
        vatType
        address
        birthDate
        city
        firstName
        id
        lastName
        oneStopShopAt
        phone
        postalCode
        state
        vatId
      }
    }
    socialLinks {
      name
      url
    }
    hasEventsEnabled
    subscribable
  }
}
fragment ImageAsset on ImageAsset {
  url
  width
  height
  hidden
}
fragment CategoryFragment on Category {
  id
  name
  slug
  postCount
}`;

export const QUERY_GET_USER_DETAILS = `
query GetUserDetails($id: ID!) {
  user(id: $id) {
    id
    name
    path
    subscribable
  }
}`;

export const QUERY_GET_PROFILE = `
query GetProfile($userId: ID!, $isModerator: Boolean!, $isOwnProfile: Boolean!) {
  user(id: $userId) {
    avatarVariant
    ...SubscribeModalCreator
    ...CreatorCta
    currency
    bio
    spotifyShowId
    hasRssFeed
    hasEventsEnabled
    hasGiftsAllowed
    hasMediaPosts
    joinedAt
    privacyPolicyEnabled
    identificationInformation {
      name
      companyId
      address
      postalCode
      city
      country
    }
    subscribeRequestState
    profileType
    isFollowing
    followsMe
    subscriber {
      status
      couponMethod
    }
    verified
    image {
      ...ImageAsset
    }
    coverImage {
      ...ImageAsset
    }
    subscription {
      status
      expires
      cancelAtPeriodEnd
      type
      applePaidPrice {
        priceCents
        currency
      }
      couponAppliedForMonths
      couponAppliedForYears
      couponAppliedForDays
      couponExpiresAt
      couponMethod
      isRecurringBlik
      period
      tier {
        id
        priceCents
        currency
      }
    }
    tierMonthly {
      ...UserTier
      discountedPriceCents
    }
    tierYearly {
      ...UserTier
      discountedPriceCents
    }
    autoTrialOffer {
      discountPercent
      durationCount
      durationUnit
    }
    hasCountsHidden
    counts {
      posts
      supporters
      followers
      supporting
      following
      supportersThreshold
      ownedCommunities
      joinedCommunities
      eventsPublished
      eventsUpcoming
      eventsPast
      creatorThreads
    }
    categories {
      ...CategoryFragment
    }
    socialLinks {
      name
      url
    }
    profileNotificationSettings {
      newPost
      newThread
      newThreadByCommunityOwner
    }
  }
  viewer @include(if: $isOwnProfile) {
    counts {
      supporters
    }
  }
  adminUserDetails(id: $userId) @include(if: $isModerator) {
    isPicked
    creator {
      stripeAccountId
    }
  }
}

fragment SubscribeModalCreator on User {
  id
  name
  path
  subscribable
  hasBlockedMe
  paymentMethods
  bundleIds
  analytics {
    ...UserAnalytics
  }
  isFollowing
}

fragment UserAnalytics on UserAnalytics {
  facebookPixelId
  tiktokPixelId
  googleAdsConversionId
  googleAdsConversionId
  googleAdsConversionLabel
  ga4Stream
  leadHub
}

fragment CreatorCta on User {
  id
  path
  name
  profileType
  isFollowing
  subscribeRequestState
  hasBlockedMe
  subscribable
  subscription {
    status
    type
  }
  tierMonthly {
    id
  }
  tierYearly {
    id
  }
  autoTrialOffer {
    durationCount
    durationUnit
  }
}

fragment ImageAsset on ImageAsset {
  url
  width
  height
  hidden
}

fragment UserTier on Tier {
  id
  currency
  priceCents
}

fragment CategoryFragment on Category {
  id
  name
  slug
  postCount
}`;

export const QUERY_GET_POST_DETAIL = `
query GetPostDetailPageQuery($id: ID!) {
  post(id: $id) {
    __typename
    id
    publishedAt
    counts {
      comments
      saves
    }
    user {
      ...SubscribeModalCreator
      verified
      counts {
        supporters
      }
      avatarVariant
      image {
        url
      }
      tierMonthly {
        ...UserTier
      }
      tierYearly {
        ...UserTier
      }
      profileType
      subscribeRequestState
      subscription {
        status
      }
    }
    ... on CompleteContentPost {
      id
      publishedAt
      isNewsletter
      state
      text
      textHtml
      title
      pinnedAt
      isAgeRestricted
      isSponsored
      savedPostInfo {
        savedAt
      }
      poll {
        ...PostCompleteContentPoll
      }
      bolt {
        totalCount
        myCount
        uniqueCount
      }
      assets {
        __typename
        ... on PostDocumentAsset {
          url
          thumbnailUrl
          thumbnail { url width height }
          name
        }
        ... on PostImageAsset {
          url
          width
          height
          isInlined
        }
        ... on PostYoutubeAsset {
          id
          thumbnailUrl
          thumbnail { url width height }
        }
        ... on PostGjirafaLivestreamAsset {
          gjirafaId
          playbackUrl
          thumbnailUrl
          thumbnail { url width height }
        }
        ... on PostGjirafaAsset {
          ...GjirafaAsset
          keyId
          isLivestreamRecording
        }
        ... on PostBunnyAsset {
          url
        }
      }
    }
    ... on PreviewContentPost {
      id
      publishedAt
      bolt {
        totalCount
        myCount
        uniqueCount
      }
      savedPostInfo {
        savedAt
      }
      ...PreviewPostAssets
      title
      text
      textHtml
      isTextTruncated
      poll {
        options {
          voteCount
          title
        }
      }
    }
    ... on LimitedContentPost {
      id
      publishedAt
      bolt {
        totalCount
        myCount
        uniqueCount
      }
      savedPostInfo {
        savedAt
      }
    }
  }
}
${FRAGMENT_SUBSCRIBE_CREATOR}
${FRAGMENT_USER_TIER}
${FRAGMENT_POLL}
${FRAGMENT_GJIRAFA_ASSET}
${FRAGMENT_PREVIEW_ASSETS}`;

export const QUERY_LIST_CREATOR_POSTS = `
query ListCreatorPosts($first: Int, $after: String, $filter: PostFilter, $sort: PostSort) {
  posts(first: $first, after: $after, filter: $filter, sort: $sort) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      id
      __typename
      pinnedAt
      ... on CompleteContentPost {
        __typename
        id
        bolt { totalCount myCount uniqueCount }
        counts { comments replies saves }
        user {
          id avatarVariant name verified path isDeleted
          image { url blurhash }
          profileType
          tierMonthly { ...UserTier }
          tierYearly { ...UserTier }
          subscription { status }
          subscribeRequestState
        }
        publishedAt
        isAgeRestricted
        isSponsored
        savedPostInfo { savedAt }
        text
        textHtml
        title
        state
        assets {
          __typename
          ... on PostImageAsset { url width height isInlined }
          ... on PostGjirafaLivestreamAsset { gjirafaId thumbnailUrl thumbnail { url width height } }
          ... on PostGjirafaAsset { ...GjirafaAsset }
          ... on PostYoutubeAsset { id thumbnailUrl thumbnail { url width height } }
          ... on PostDocumentAsset { thumbnailUrl thumbnail { url width height } url name }
          ... on PostBunnyAsset { url }
        }
        poll { ...PostCompleteContentPoll }
      }
      ... on LimitedContentPost {
        id
        counts { comments replies saves }
        bolt { totalCount myCount uniqueCount }
        publishedAt
        user { id avatarVariant name verified path isDeleted image { url } profileType }
        savedPostInfo { savedAt }
      }
      ... on PreviewContentPost {
        id
        pinnedAt
        publishedAt
        savedPostInfo { savedAt }
        counts { comments replies saves }
        bolt { totalCount myCount uniqueCount }
        user { id avatarVariant name verified path isDeleted hasBlockedMe image { url blurhash } profileType }
        ...PreviewPostAssets
        title
        text
        textHtml
        poll { options { voteCount title } }
      }
    }
  }
}
${FRAGMENT_USER_TIER}
${FRAGMENT_GJIRAFA_ASSET}
${FRAGMENT_POLL}
${FRAGMENT_PREVIEW_ASSETS}`;

export const QUERY_LIST_PROFILE_FEED_POST = `
query ListProfileFeedPost($first: Int, $afterPost: String, $postFilter: PostFilter, $postSort: PostSort) {
  posts(first: $first, after: $afterPost, filter: $postFilter, sort: $postSort) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      id
      __typename
      pinnedAt
      ... on LimitedContentPost {
        ...ProfileFeedLimitedContentPost
      }
      ... on CompleteContentPost {
        ...ProfileFeedCompletedContentPost
      }
      ... on PreviewContentPost {
        ...ProfileFeedPreviewContentPost
      }
    }
  }
}

fragment ProfileFeedLimitedContentPost on LimitedContentPost {
  id
  counts {
    comments
    replies
    saves
  }
  bolt {
    totalCount
    myCount
    uniqueCount
  }
  publishedAt
  user {
    ...User
    isDeleted
    image {
      url
    }
    profileType
  }
  savedPostInfo {
    savedAt
  }
}

fragment User on User {
  id
  avatarVariant
  name
  verified
  path
}

fragment ProfileFeedCompletedContentPost on CompleteContentPost {
  __typename
  id
  bolt {
    totalCount
    myCount
    uniqueCount
  }
  counts {
    comments
    replies
    saves
  }
  user {
    ...User
    isDeleted
    image {
      url
      blurhash
    }
    profileType
    tierMonthly {
      ...UserTier
    }
    tierYearly {
      ...UserTier
    }
    subscription {
      status
    }
    subscribeRequestState
  }
  publishedAt
  isAgeRestricted
  isSponsored
  savedPostInfo {
    savedAt
  }
  text
  textHtml
  title
  state
  assets {
    __typename
    ... on PostImageAsset {
      url
      width
      height
      isInlined
    }
    ... on PostGjirafaLivestreamAsset {
      gjirafaId
      thumbnailUrl
      thumbnail {
        url
        width
        height
      }
    }
    ... on PostGjirafaAsset {
      ...GjirafaAsset
    }
    ... on PostYoutubeAsset {
      id
      thumbnailUrl
      thumbnail {
        url
        width
        height
      }
    }
    ... on PostDocumentAsset {
      thumbnailUrl
      thumbnail {
        url
        width
        height
      }
      url
      name
    }
    ... on PostBunnyAsset {
      url
    }
  }
  poll {
    ...PostCompleteContentPoll
  }
}

fragment ProfileFeedPreviewContentPost on PreviewContentPost {
  id
  pinnedAt
  publishedAt
  savedPostInfo {
    savedAt
  }
  counts {
    comments
    replies
    saves
  }
  bolt {
    totalCount
    myCount
    uniqueCount
  }
  user {
    ...User
    isDeleted
    hasBlockedMe
    image {
      url
      blurhash
    }
    profileType
  }
  ...PreviewPostAssets
  title
  text
  textHtml
  poll {
    options {
      voteCount
      title
    }
  }
}
${FRAGMENT_USER_TIER}
${FRAGMENT_GJIRAFA_ASSET}
${FRAGMENT_POLL}
${FRAGMENT_PREVIEW_ASSETS}`;

export const QUERY_LIST_POST_COMMENTS = `
query ListPostComments($id: ID!, $first: Int, $after: String) {
  comments(id: $id, first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      id
      text
      publishedAt
      counts {
        replies
      }
      user {
        id
        name
        verified
        image {
          url
        }
      }
    }
  }
}`;

export const QUERY_FEATURED_POSTS = `
query FeaturedPosts($first: Int = 20, $after: String, $filter: FeaturedPostsFilter = null, $sort: PostSort = null) {
  featuredPosts(first: $first, after: $after, filter: $filter, sort: $sort) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      __typename
      id
      ... on CompleteContentPost {
        title
        text
        textHtml
        publishedAt
        pinnedAt
        isSponsored
        isAgeRestricted
        state
        savedPostInfo { savedAt }
        bolt { totalCount myCount uniqueCount }
        counts { comments replies saves }
        user {
          avatarVariant id name path verified isDeleted profileType
          tierMonthly { ...UserTier }
          tierYearly { ...UserTier }
          subscription { status }
          subscribeRequestState
          image { ...ImageAsset }
        }
        poll { ...PostCompleteContentPoll }
        assets {
          __typename
          ... on PostImageAsset { url height width isInlined }
          ... on PostGjirafaAsset { ...GjirafaAsset }
          ... on PostGjirafaLivestreamAsset { gjirafaId thumbnailUrl thumbnail { url width height } }
          ... on PostDocumentAsset { url name thumbnailUrl thumbnail { url width height } }
          ... on PostYoutubeAsset { id thumbnailUrl thumbnail { url width height } }
          ... on PostBunnyAsset { url }
        }
      }
      ... on PreviewContentPost {
        title
        text
        textHtml
        publishedAt
        pinnedAt
        savedPostInfo { savedAt }
        bolt { totalCount myCount uniqueCount }
        counts { comments replies saves }
        user {
          id name path verified isDeleted hasBlockedMe profileType avatarVariant
          image { ...ImageAsset }
        }
        poll { options { title voteCount } }
        ...PreviewPostAssets
      }
      ... on LimitedContentPost {
        publishedAt
        pinnedAt
        savedPostInfo { savedAt }
        bolt { totalCount myCount uniqueCount }
        counts { comments replies saves }
        user {
          id name path verified isDeleted profileType avatarVariant
          image { ...ImageAsset }
        }
      }
    }
  }
}
${FRAGMENT_USER_TIER}
${FRAGMENT_IMAGE_ASSET}
${FRAGMENT_GJIRAFA_ASSET}
${FRAGMENT_POLL}
${FRAGMENT_PREVIEW_ASSETS}`;

export const QUERY_CATEGORY_CREATORS = `
query CategoryCreators($first: Int = 12, $filter: UserFilter, $sort: UserSort) {
  users(first: $first, filter: $filter, sort: $sort) {
    nodes {
      id
      path
      profileType
      isFollowing
      followsMe
      subscribeRequestState
      hasBlockedMe
      subscription { status type }
      subscriber { status }
      tierMonthly { id }
      tierYearly { id }
      autoTrialOffer { durationCount durationUnit }
      avatarVariant
      name
      bio
      verified
      image { url }
      hasCountsHidden
      counts { posts followers supporters }
    }
  }
}`;

export const QUERY_SEARCH_USERS = `
query SearchUsers($query: String!, $first: Int! = 20) {
  users: searchUsers(query: $query, first: $first) {
    nodes {
      avatarVariant
      name
      path
      verified
      id
      bio
      image { url }
      isDeleted
    }
  }
}`;

export const QUERY_SEARCH_POSTS = `
query SearchPosts($query: String!, $first: Int!) {
  posts(
    first: $first
    filter: { term: $query }
    sort: { by: TERM_RELEVANCE, order: DESC }
  ) {
    nodes {
      __typename
      id
      user { id name path }
      ... on CompleteContentPost {
        id
        text
        title
        isAgeRestricted
        assets {
          ... on PostGjirafaAsset {
            __typename
            gjirafaId
            hasAudio
            hasVideo
            isDuplicateAudio
            previewStaticUrl
            thumbnailUrl
            thumbnailBlurhash
            thumbnail { url width height }
            duration
          }
          ... on PostGjirafaLivestreamAsset {
            __typename
            gjirafaId
            thumbnailUrl
            thumbnail { url width height }
          }
          ... on PostDocumentAsset {
            __typename
            thumbnailUrl
            thumbnail { url width height }
          }
          ... on PostImageAsset {
            __typename
            url
            width
            height
            isInlined
          }
          ... on PostYoutubeAsset {
            __typename
            id
            thumbnailUrl
            thumbnail { url width height }
          }
          ... on PostBunnyAsset {
            __typename
            url
          }
        }
        poll { id }
      }
    }
  }
}`;

export const QUERY_SEARCH_EVENTS = `
query SearchEvents($query: String!, $endsAfter: DateTime!, $first: Int!) {
  events(
    first: $first
    filter: { term: $query, endsAfter: $endsAfter }
    sort: { by: START_AT, order: ASC }
  ) {
    nodes {
      id
      slug
      name
      startAt
      host { path }
      coverImage { url }
      location { text }
    }
  }
}`;

export const QUERY_CREATOR_FOLLOW = `
mutation CreatorFollow($creatorId: ID!) {
  creatorFollow(creatorId: $creatorId) {
    success
  }
}`;

export const QUERY_GET_VIEWER_SUBSCRIPTION = `
query GetViewerSubscription($creatorId: ID!) {
  viewerSubscription(creatorId: $creatorId) {
    id
    status
    expires
    period
    tier {
      priceCents
      currency
    }
  }
}`;

export const QUERY_CONNECTED_COMMUNITY = `
query ConnectedCommunity($filter: CommunityFilter) {
  communities(filter: $filter, first: 1) {
    nodes {
      ...CommunitiesListItem
      isMember
      threadsCount
    }
  }
}

fragment CommunitiesListItem on Community {
  id
  slug
  name
  description
  type
  enabled
  image {
    ...ImageAsset
  }
}

fragment ImageAsset on ImageAsset {
  url
  width
  height
  hidden
}`;

export const QUERY_LIST_THREAD = `
query ListThread($communityId: ID!, $after: String, $sort: PostSort) {
  posts(
    after: $after
    filter: {communityId: $communityId}
    sort: $sort
    first: 10
  ) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      __typename
      id
      pinnedAt
      ... on CompleteContentPost {
        ...CompleteContentThread
      }
    }
  }
}

fragment CompleteContentThread on CompleteContentPost {
  text
  textHtml
  counts {
    comments
    replies
  }
  user {
    id
    path
    verified
    isDeleted
    name
    avatarVariant
    image {
      ...ImageAsset
    }
  }
  assets {
    ...CommunityPostImageAsset
  }
  voteScore
  myVote
  publishedAt
}

fragment ImageAsset on ImageAsset {
  url
  width
  height
  hidden
}

fragment CommunityPostImageAsset on PostImageAsset {
  __typename
  url
  width
  height
}`;
