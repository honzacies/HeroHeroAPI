import type { RequestHandler } from "../RequestHandler";
import { GetPostDetail, ListPostComments } from "../endpoints/PostEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { PostAuthor, PostBolt, PostCounts, PostPoll } from "./CompleteContentPost";
import type { PostAsset } from "./PostAsset";

export class PreviewContentPost extends HeroHeroEntity {
    __typename: "PreviewContentPost" = "PreviewContentPost";
    id!: string;
    publishedAt!: string;
    pinnedAt?: string | null;
    title?: string;
    text?: string;
    textHtml?: string;
    isTextTruncated?: boolean;
    savedPostInfo?: { savedAt: string } | null;
    bolt?: PostBolt;
    counts?: PostCounts;
    user!: PostAuthor;
    poll?: PostPoll | null;
    assets: PostAsset[] = [];

    constructor(data: Partial<PreviewContentPost>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.__typename = "PreviewContentPost";
        this.assets = Array.isArray(data.assets) ? data.assets : [];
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
