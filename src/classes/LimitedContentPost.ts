import type { CompleteContentPost, PostAuthor, PostBolt, PostCounts } from "./CompleteContentPost";
import type { PreviewContentPost } from "./PreviewContentPost";

export interface LimitedContentPost {
    __typename: "LimitedContentPost";
    id: string;
    publishedAt: string;
    pinnedAt?: string | null;
    savedPostInfo?: { savedAt: string } | null;
    bolt?: PostBolt;
    counts?: PostCounts;
    user: PostAuthor;
}

export type HeroHeroPost = CompleteContentPost | PreviewContentPost | LimitedContentPost;
