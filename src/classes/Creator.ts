import type { CreatorCategory, ImageAsset, SocialLink, UserAnalytics, UserTier } from "./Common";

export interface UserDetails {
    id: string;
    name: string;
    path: string;
    subscribable: boolean;
}

export interface CreatorCounts {
    posts: number;
    supporters: number;
    followers: number;
    supporting: number;
    following: number;
    supportersThreshold?: number | null;
    ownedCommunities?: number;
    joinedCommunities?: number;
    eventsPublished?: number | null;
    eventsUpcoming?: number | null;
    eventsPast?: number | null;
    creatorThreads?: number | null;
}

export interface Creator {
    id: string;
    name: string;
    path: string;
    avatarVariant?: string;
    subscribable: boolean;
    hasBlockedMe: boolean | null;
    paymentMethods?: unknown[];
    bundleIds?: unknown[];
    analytics?: UserAnalytics | null;
    currency?: string | null;
    bio: string;
    spotifyShowId?: string | null;
    hasRssFeed?: boolean;
    hasEventsEnabled?: boolean;
    hasGiftsAllowed?: boolean;
    hasMediaPosts?: boolean;
    joinedAt?: string | null;
    privacyPolicyEnabled?: boolean;
    identificationInformation?: {
        name?: string | null;
        companyId?: string | null;
        address?: string | null;
        postalCode?: string | null;
        city?: string | null;
        country?: string | null;
    } | null;
    subscribeRequestState?: string | null;
    profileType: "PUBLIC" | "PRIVATE" | string;
    isFollowing?: boolean | null;
    followsMe?: boolean | null;
    subscriber?: {
        status?: string | null;
        couponMethod?: string | null;
    } | null;
    verified: boolean;
    role?: string | null;
    isModerator?: boolean;
    image?: ImageAsset | null;
    coverImage?: ImageAsset | null;
    subscription?: {
        status?: string | null;
        expires?: string | null;
        cancelAtPeriodEnd?: boolean | null;
        type?: string | null;
        period?: string | null;
        tier?: UserTier | null;
    } | null;
    tierMonthly?: UserTier | null;
    tierYearly?: UserTier | null;
    autoTrialOffer?: {
        discountPercent: number;
        durationCount: number;
        durationUnit: string;
    } | null;
    hasCountsHidden?: boolean;
    counts?: CreatorCounts | null;
    categories?: CreatorCategory[];
    socialLinks?: SocialLink[];
    profileNotificationSettings?: {
        newPost?: boolean;
        newThread?: boolean;
        newThreadByCommunityOwner?: boolean;
    } | null;
}
