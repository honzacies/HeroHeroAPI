import type { RequestHandler } from "../RequestHandler";
import type { CreatorCategory, ImageAsset, PostSortBy, SocialLink, SortOrder, UserAnalytics, UserTier } from "./Common";
import { FormatPriceCZK, HeroHeroEntity } from "./BaseEntity";
import {
    ConnectedCommunity,
    CreatorFollow,
    GetProfile,
    GetViewerSubscription,
} from "../endpoints/ProfileEndpoints";
import { ListPopularCreatorPosts, ListProfileFeedPosts } from "../endpoints/PostEndpoints";

export function EnrichTierPrice(tier?: UserTier | null): UserTier | null | undefined {
    if (!tier || typeof tier.priceCents !== "number") return tier;
    return {
        ...tier,
        priceCZK: FormatPriceCZK(tier.priceCents, tier.currency || "CZK"),
    };
}

export class UserDetails extends HeroHeroEntity {
    id!: string;
    name!: string;
    path!: string;
    subscribable!: boolean;

    constructor(data: Partial<UserDetails>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetProfile(options?: { isModerator?: boolean; isOwnProfile?: boolean }) {
        return GetProfile(this.RequireHandler(), this.id, options);
    }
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

export interface CreatorSubscription {
    status?: string | null;
    expires?: string | null;
    cancelAtPeriodEnd?: boolean | null;
    type?: string | null;
    applePaidPrice?: {
        priceCents: number;
        currency: string;
    } | null;
    couponAppliedForMonths?: number | null;
    couponAppliedForYears?: number | null;
    couponAppliedForDays?: number | null;
    couponExpiresAt?: string | null;
    couponMethod?: string | null;
    isRecurringBlik?: boolean | null;
    period?: string | null;
    tier?: UserTier | null;
}

export class Creator extends HeroHeroEntity {
    id!: string;
    name!: string;
    path!: string;
    avatarVariant?: string;
    subscribable!: boolean;
    hasBlockedMe!: boolean | null;
    paymentMethods?: unknown[];
    bundleIds?: unknown[];
    analytics?: UserAnalytics | null;
    currency?: string | null;
    bio!: string;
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
    profileType!: "PUBLIC" | "PRIVATE" | string;
    isFollowing?: boolean | null;
    followsMe?: boolean | null;
    subscriber?: {
        status?: string | null;
        couponMethod?: string | null;
    } | null;
    verified!: boolean;
    role?: string | null;
    isModerator?: boolean;
    image?: ImageAsset | null;
    coverImage?: ImageAsset | null;
    subscription?: CreatorSubscription | null;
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

    constructor(data: Partial<Creator>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        if (this.tierMonthly) this.tierMonthly = EnrichTierPrice(this.tierMonthly);
        if (this.tierYearly) this.tierYearly = EnrichTierPrice(this.tierYearly);
        if (this.subscription?.tier) {
            this.subscription = {
                ...this.subscription,
                tier: EnrichTierPrice(this.subscription.tier),
            };
        }
        this.AttachHandler(handler);
    }

    HasActiveSubscription(): boolean {
        return this.subscription?.status === "ACTIVE";
    }

    IsSubscriptionPastDue(): boolean {
        return this.subscription?.status === "PAST_DUE";
    }

    GetMonthlyPriceCZK(): string | null {
        return this.tierMonthly?.priceCZK ?? null;
    }

    GetYearlyPriceCZK(): string | null {
        return this.tierYearly?.priceCZK ?? null;
    }

    GetSubscriptionPriceCZK(): string | null {
        return this.subscription?.tier?.priceCZK ?? null;
    }

    GetAvatarUrl(): string | null {
        return this.image?.url ?? null;
    }

    GetCoverUrl(): string | null {
        return this.coverImage?.url ?? null;
    }

    Follow() {
        return CreatorFollow(this.RequireHandler(), this.id);
    }

    GetViewerSubscription() {
        return GetViewerSubscription(this.RequireHandler(), this.id);
    }

    GetConnectedCommunity() {
        return ConnectedCommunity(this.RequireHandler(), this.id);
    }

    ListPosts(options?: {
        sortBy?: "PINNED_AT" | "VIEWS" | "PUBLISHED_AT";
        sortOrder?: SortOrder;
        first?: number;
        after?: string | null;
        categoryId?: string;
    }) {
        return ListProfileFeedPosts(this.RequireHandler(), this.id, options);
    }

    ListPopularPosts(options?: { first?: number; after?: string | null }) {
        return ListPopularCreatorPosts(this.RequireHandler(), this.id, options);
    }
}
