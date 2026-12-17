import type { RequestHandler } from "../RequestHandler";
import { ExtractMediaStreams, ListPostComments, type ExtractedMediaStream } from "../endpoints/PostEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { ImageAsset, UserTier } from "./Common";
import type { PostAsset } from "./PostAsset";

export interface PostAuthor {
    id: string;
    name: string;
    path: string;
    verified: boolean;
    avatarVariant?: string;
    profileType?: string;
    isDeleted?: boolean;
    hasBlockedMe?: boolean | null;
    isFollowing?: boolean | null;
    subscribable?: boolean;
    subscribeRequestState?: string | null;
    subscription?: { status?: string | null } | null;
    image?: ImageAsset | null;
    counts?: { supporters?: number | null } | null;
    tierMonthly?: UserTier | null;
    tierYearly?: UserTier | null;
}

export interface PostBolt {
    totalCount: number;
    myCount: number | null;
    uniqueCount: number | null;
}

export interface PostCounts {
    comments: number;
    replies?: number;
    saves: number;
}

export interface PostPollOption {
    id?: string;
    title: string;
    voteCount: number;
    hasVotedFor?: boolean;
}

export interface PostPoll {
    id?: string;
    deadline?: string | null;
    options: PostPollOption[];
}

export class CompleteContentPost extends HeroHeroEntity {
    __typename: "CompleteContentPost" = "CompleteContentPost";
    id!: string;
    publishedAt!: string;
    pinnedAt?: string | null;
    isNewsletter?: boolean;
    state?: string;
    title?: string;
    text?: string;
    textHtml?: string;
    isAgeRestricted?: boolean;
    isSponsored?: boolean;
    savedPostInfo?: { savedAt: string } | null;
    bolt?: PostBolt;
    counts?: PostCounts;
    user!: PostAuthor;
    poll?: PostPoll | null;
    assets: PostAsset[] = [];

    constructor(data: Partial<CompleteContentPost>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.__typename = "CompleteContentPost";
        this.assets = Array.isArray(data.assets) ? data.assets : [];
        this.AttachHandler(handler);
    }

    IsUnlocked(): this is CompleteContentPost {
        return true;
    }

    ExtractMediaStreams(): ExtractedMediaStream[] {
        return ExtractMediaStreams(this);
    }

    GetVideoStreamUrl(): string | null {
        const video = this.ExtractMediaStreams().find((s) => s.videoStreamUrl);
        return video?.videoStreamUrl ?? null;
    }

    GetAudioStreamUrl(): string | null {
        const audio = this.ExtractMediaStreams().find((s) => s.audioStreamUrl || s.audioStaticUrl);
        return audio?.audioStreamUrl ?? audio?.audioStaticUrl ?? null;
    }

    GetPublishedDate(): Date | null {
        const date = new Date(this.publishedAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    ListComments(options?: { first?: number; after?: string | null }) {
        return ListPostComments(this.RequireHandler(), this.id, options);
    }
}
