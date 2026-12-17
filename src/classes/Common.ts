export type CookieInput = string | Record<string, string>;

export interface HeroHeroClientOptions {
    /** HeroHero session cookie string (e.g. "session=...") or key/value map. Optional for public routes. */
    cookies?: CookieInput;
    /** Custom GraphQL endpoint URL (defaults to https://svc-prod.herohero.co/graphql/). */
    endpoint?: string;
    /** Device ID sent in X-Device-Id header. */
    deviceId?: string;
    /** Custom User-Agent header. */
    userAgent?: string;
    /** Extra headers merged into every request. */
    headers?: Record<string, string>;
    /** Request timeout in milliseconds (defaults to 20000). */
    timeoutMs?: number;
    /** Optional custom fetch implementation (useful for testing or custom proxies). */
    fetchFn?: typeof fetch;
}

export interface ImageAsset {
    url?: string;
    width?: number;
    height?: number;
    hidden?: boolean;
    blurhash?: string | null;
}

export interface UserAnalytics {
    facebookPixelId: string | null;
    tiktokPixelId: string | null;
    googleAdsConversionId: string | null;
    googleAdsConversionLabel: string | null;
    ga4Stream: string | null;
    leadHub: unknown | null;
}

export interface UserTier {
    id?: string;
    currency: string;
    priceCents: number;
    discountedPriceCents?: number | null;
    priceCZK?: string;
}

export interface CreatorCategory {
    id: string;
    name: string;
    slug: string;
    postCount?: number;
}

export interface SocialLink {
    name: string;
    url: string;
}

export interface PageInfo {
    hasNextPage: boolean;
    endCursor?: string | null;
}

export interface CursorPage<T> {
    items: T[];
    nextCursor: string | null;
    hasNextPage: boolean;
}

export type PostSortBy = "PINNED_AT" | "PUBLISHED_AT" | "VIEWS" | "TERM_RELEVANCE";
export type SortOrder = "ASC" | "DESC";
