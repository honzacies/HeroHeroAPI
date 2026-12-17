import type { RequestHandler } from "../RequestHandler";
import { ListPostComments } from "../endpoints/PostEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { ImageAsset } from "./Common";

export class PostComment extends HeroHeroEntity {
    id!: string;
    text!: string;
    publishedAt!: string;
    counts?: { replies: number } | null;
    user: {
        id: string;
        name: string;
        verified?: boolean;
        image?: ImageAsset | null;
    } | null = null;

    constructor(data: Partial<PostComment>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetPublishedDate(): Date | null {
        const date = new Date(this.publishedAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    GetRepliesCount(): number {
        return this.counts?.replies ?? 0;
    }

    ListReplies(options?: { first?: number; after?: string | null }) {
        return ListPostComments(this.RequireHandler(), this.id, options);
    }
}
