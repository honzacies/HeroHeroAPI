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

export interface CompleteContentPost {
    __typename: "CompleteContentPost";
    id: string;
    publishedAt: string;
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
    user: PostAuthor;
    poll?: PostPoll | null;
    assets: PostAsset[];
}
