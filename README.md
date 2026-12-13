<h1 align="center">HeroHeroAPI</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@honzacies/herohero-api"><img src="https://img.shields.io/npm/v/@honzacies/herohero-api?logo=npm&color=CB3837" alt="npm"></a>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/license-MIT-d9302d" alt="License: MIT">
</p>

<p align="center">
  <b>Type-rich, zero-dependency TypeScript wrapper for the HeroHero GraphQL API.</b><br>
  Inspect creator profiles, feeds, posts, comments, search, and unlocked media streams from Bun or Node.js.
</p>

<p align="center">
  TypeScript · zero runtime dependencies · native <code>fetch</code> · built for Bun &amp; Node 18+ · by <b>honzacies</b>
</p>

---

## What is HeroHeroAPI?

HeroHeroAPI gives you a clean, strongly typed TypeScript client over HeroHero's GraphQL backend (`https://svc-prod.herohero.co/graphql/`).

1. **Connect.** Create a `HeroHeroClient` with optional session cookies (`cookies`) for authenticated routes, or leave it empty for public routes.
2. **Inspect.** Query creator profiles, paginated post feeds, comments, featured posts, categories, search results, and IRL events using CamelCase methods and strict types.
3. **Stream safely.** Extract video/audio stream URLs from unlocked `CompleteContentPost` items. If a route or post requires a login or active subscription, HeroHeroAPI throws a typed error instead of failing silently.

> **Important.** This library is strictly for programmatic inspection of HeroHero's API — **not** a paywall bypass tool. Accessing subscriber-only posts or media streams requires valid session cookies from an account that already has access.

## Features

### Profiles & feeds
- **Creator profiles** (`GetProfile`): bio, avatar, cover image, verification status, monthly/yearly tiers, auto-trial offers, social links, categories, and subscriber/post counts.
- **Authenticated viewer** (`GetViewer`): fetch the currently signed-in account (requires a valid session cookie).
- **Paginated feeds** (`ListCreatorPosts`, `ListPopularCreatorPosts`, `ListProfileFeedPosts`): cursor-based pagination (`items`, `nextCursor`, `hasNextPage`) sorted by date or views.

### Posts & media streams
- **Post details** (`GetPostDetail`): discriminated union of `CompleteContentPost`, `PreviewContentPost`, and `LimitedContentPost`.
- **Media extraction** (`HeroHeroClient.ExtractMediaStreams`): pulls structured `video`, `audio`, `livestream`, `image`, `document`, `youtube`, and `bunny` asset metadata from unlocked posts.
- **Comments** (`ListPostComments`): cursor-paginated comment threads with reply counts and author metadata.

### Discovery & search
- **Featured & categories**: `GetFeaturedPosts` and `GetCategoryCreators`.
- **Search**: `SearchUsers`, `SearchPosts`, and `SearchEvents` (IRL events with host, cover, and location coordinates).

### Auth & error handling
Every failure maps to an explicit, inspectable error class:

| Error class | When it is thrown |
| --- | --- |
| `HeroHeroAuthError` | A route requires login without cookies, HTTP `401`/`403` is returned, or GraphQL responds with `UNAUTHENTICATED` / `FORBIDDEN` |
| `HeroHeroAccessError` | `requireFullAccess: true` or `ExtractMediaStreams()` is called on a paywalled `LimitedContentPost` or `PreviewContentPost` |
| `HeroHeroNetworkError` | Request timeout (`AbortSignal.timeout`) or non-OK upstream HTTP status |
| `HeroHeroError` | Other GraphQL errors or malformed responses |

## Install

```bash
npm install @honzacies/herohero-api
# or
bun add @honzacies/herohero-api
```

## Quick start

```ts
import {
  HeroHeroAccessError,
  HeroHeroAuthError,
  HeroHeroClient,
} from "@honzacies/herohero-api";

const client = new HeroHeroClient({
  // Optional for public routes; pass string or key/value object for authenticated routes
  cookies: process.env.HEROHERO_COOKIE,
});

// 1. Inspect a creator profile
const creator = await client.GetProfile("creator_id_here");
console.log(creator?.name, creator?.counts?.supporters);

// 2. Paginate creator posts
const page = await client.ListCreatorPosts("creator_id_here", { first: 12 });
for (const post of page.items) {
  console.log(post.id, post.__typename);
}

// 3. Extract media streams from an unlocked post
try {
  const post = await client.GetPostDetail("post_id_here", { requireFullAccess: true });
  if (post) {
    const streams = HeroHeroClient.ExtractMediaStreams(post);
    console.log(streams);
  }
} catch (err) {
  if (err instanceof HeroHeroAuthError) {
    console.error("Login cookie required:", err.message);
  } else if (err instanceof HeroHeroAccessError) {
    console.error("Creator subscription required:", err.message);
  } else {
    throw err;
  }
}
```

## Architecture

Everything flows through a single global `RequestHandler`, while domain logic stays split into small, readable modules:

```text
src/
├── RequestHandler.ts             # HTTP POST transport, cookies, timeouts, error mapping
├── HeroHeroClient.ts             # Clean facade delegating to RequestHandler + endpoints
├── Queries.ts                    # GraphQL documents & fragments
├── Errors.ts                     # HeroHeroAuthError, HeroHeroAccessError, HeroHeroNetworkError
├── Types.ts                      # Barrel re-export of all class/model definitions
├── endpoints/
│   ├── ProfileEndpoints.ts       # ActiveSessionUser, GetUserDetails, GetProfile
│   ├── PostEndpoints.ts          # GetPostDetail, ListCreatorPosts, comments, media extraction
│   └── DiscoveryEndpoints.ts     # CategoryCreators, SearchUsers, SearchPosts, SearchEvents
└── classes/
    ├── Common.ts                 # Client options, tiers, categories, pagination types
    ├── Creator.ts                # Creator & CreatorCounts
    ├── CompleteContentPost.ts    # Unlocked post, author, bolt, poll
    ├── PreviewContentPost.ts     # Preview post
    ├── LimitedContentPost.ts     # Paywalled post & HeroHeroPost union
    ├── PostAsset.ts              # Video, audio, livestream, image, document, YouTube, Bunny
    ├── PostComment.ts
    ├── SpotlightCreator.ts
    ├── UserSearchResult.ts
    ├── PostSearchResult.ts
    └── IRLEvent.ts
```

You can use `HeroHeroClient` directly, or call any endpoint function with your own `RequestHandler` instance:

```ts
import { GetProfile, RequestHandler } from "@honzacies/herohero-api";

const handler = new RequestHandler({ cookies: process.env.HEROHERO_COOKIE });
const creator = await GetProfile(handler, "creator_id_here");
```

## API reference

| Method | Auth required | Returns |
| --- | --- | --- |
| `ActiveSessionUser()` | Yes | `Promise<Creator>` |
| `GetUserDetails(userId)` | No | `Promise<UserDetails \| null>` |
| `GetProfile(creatorId, options?)` | Optional (`isOwnProfile` / `isModerator`) | `Promise<Creator \| null>` |
| `GetPostDetail(postId, options?)` | For full paywalled content | `Promise<HeroHeroPost \| null>` |
| `ListCreatorPosts(creatorId, options?)` | Optional | `Promise<CursorPage<HeroHeroPost>>` |
| `ListPopularCreatorPosts(creatorId, options?)` | Optional | `Promise<CursorPage<HeroHeroPost>>` |
| `ListProfileFeedPosts(creatorId, options?)` | Optional | `Promise<CursorPage<HeroHeroPost>>` |
| `ListPostComments(postId, options?)` | Optional | `Promise<CursorPage<PostComment>>` |
| `GetFeaturedPosts(options?)` | No | `Promise<CursorPage<HeroHeroPost>>` |
| `GetCategoryCreators(categoryId, options?)` | No | `Promise<SpotlightCreator[]>` |
| `SearchUsers(query, first?)` | No | `Promise<UserSearchResult[]>` |
| `SearchPosts(query, first?)` | No | `Promise<PostSearchResult[]>` |
| `SearchEvents(query, options?)` | No | `Promise<IRLEvent[]>` |
| `HeroHeroClient.IsUnlockedPost(post)` | — | `post is CompleteContentPost` |
| `HeroHeroClient.ExtractMediaStreams(post)` | — | `ExtractedMediaStream[]` |

## Development & checks

```bash
bun test           # Unit tests (auth guards, cookies, errors, stream extraction)
bun run typecheck  # Strict TypeScript check (tsc --noEmit)
bun run build      # Emit JS + .d.ts declarations to dist/
```

## To-do

- [ ] Add login flow instead of requiring manual session cookies
- [ ] Explore and map more of the `/explore` endpoint
- [ ] Add phone device simulation (mobile headers / `User-Agent` presets)

## License

[MIT](LICENSE) © [honzacies](https://github.com/honzacies)
