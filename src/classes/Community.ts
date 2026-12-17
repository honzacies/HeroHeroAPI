import type { RequestHandler } from "../RequestHandler";
import { ListPostComments } from "../endpoints/PostEndpoints";
import { ListThread } from "../endpoints/ProfileEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { ImageAsset, PostSortBy, SortOrder, UserTier } from "./Common";
import { EnrichTierPrice } from "./Creator";

export class CreatorFollowResult {
    success!: boolean;

    constructor(data: Partial<CreatorFollowResult>) {
        this.success = Boolean(data.success);
    }
}

export class ViewerSubscription extends HeroHeroEntity {
    id!: string;
    status!: string;
    expires?: string | null;
    period?: string | null;
    tier?: UserTier | null;

    constructor(data: Partial<ViewerSubscription>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        if (this.tier) this.tier = EnrichTierPrice(this.tier);
        this.AttachHandler(handler);
    }

    IsActive(): boolean {
        return this.status === "ACTIVE";
    }

    GetPriceCZK(): string | null {
        return this.tier?.priceCZK ?? null;
    }
}

export class CommunityInfo extends HeroHeroEntity {
    id!: string;
    slug!: string;
    name!: string;
    description?: string | null;
    type!: string;
    enabled!: boolean;
    image?: ImageAsset | null;
    isMember?: boolean;
    threadsCount?: number;

    constructor(data: Partial<CommunityInfo>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetImageUrl(): string | null {
        return this.image?.url ?? null;
    }

    ListThread(options?: {
        after?: string | null;
        sortBy?: PostSortBy;
        sortOrder?: SortOrder;
    }) {
        return ListThread(this.RequireHandler(), this.id, options);
    }
}

export interface ThreadPostUser {
    id: string;
    path: string;
    verified: boolean;
    isDeleted?: boolean;
    name: string;
    avatarVariant?: number | string;
    image?: ImageAsset | null;
}

export interface ThreadPostImageAsset {
    __typename: "PostImageAsset";
    url: string;
    width?: number;
    height?: number;
}

export class ThreadPost extends HeroHeroEntity {
    __typename: "CompleteContentPost" | string = "CompleteContentPost";
    id!: string;
    pinnedAt?: string | null;
    text?: string | null;
    textHtml?: string | null;
    counts?: {
        comments: number;
        replies: number;
    } | null;
    user?: ThreadPostUser | null;
    assets?: ThreadPostImageAsset[];
    voteScore?: number;
    myVote?: string;
    publishedAt?: string;

    constructor(data: Partial<ThreadPost>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetPublishedDate(): Date | null {
        if (!this.publishedAt) return null;
        const date = new Date(this.publishedAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    ListComments(options?: { first?: number; after?: string | null }) {
        return ListPostComments(this.RequireHandler(), this.id, options);
    }
}
