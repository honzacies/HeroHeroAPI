import type { RequestHandler } from "../RequestHandler";
import { GetPostDetail, ListPostComments } from "../endpoints/PostEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import { CompleteContentPost, type PostAuthor, type PostBolt, type PostCounts } from "./CompleteContentPost";
import { PreviewContentPost } from "./PreviewContentPost";

export class LimitedContentPost extends HeroHeroEntity {
    __typename: "LimitedContentPost" = "LimitedContentPost";
    id!: string;
    publishedAt!: string;
    pinnedAt?: string | null;
    savedPostInfo?: { savedAt: string } | null;
    bolt?: PostBolt;
    counts?: PostCounts;
    user!: PostAuthor;

    constructor(data: Partial<LimitedContentPost>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.__typename = "LimitedContentPost";
        this.AttachHandler(handler);
    }

    IsUnlocked(): boolean {
        return false;
    }

    GetPublishedDate(): Date | null {
        const date = new Date(this.publishedAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    GetDetail(options?: { requireFullAccess?: boolean }) {
        return GetPostDetail(this.RequireHandler(), this.id, options);
    }

    ListComments(options?: { first?: number; after?: string | null }) {
        return ListPostComments(this.RequireHandler(), this.id, options);
    }
}

export type HeroHeroPost = CompleteContentPost | PreviewContentPost | LimitedContentPost;

export function HydrateHeroHeroPost(raw: HeroHeroPost | Record<string, unknown>, handler?: RequestHandler): HeroHeroPost {
    const typename = (raw as { __typename?: string }).__typename;
    if (typename === "CompleteContentPost") {
        return new CompleteContentPost(raw as Partial<CompleteContentPost>, handler);
    }
    if (typename === "PreviewContentPost") {
        return new PreviewContentPost(raw as Partial<PreviewContentPost>, handler);
    }
    return new LimitedContentPost(raw as Partial<LimitedContentPost>, handler);
}
