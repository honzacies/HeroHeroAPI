import type { PostAuthor, PostBolt, PostCounts, PostPoll } from "./CompleteContentPost";
import type { PostAsset } from "./PostAsset";

export interface PreviewContentPost {
    __typename: "PreviewContentPost";
    id: string;
    publishedAt: string;
    pinnedAt?: string | null;
    title?: string;
    text?: string;
    textHtml?: string;
    isTextTruncated?: boolean;
    savedPostInfo?: { savedAt: string } | null;
    bolt?: PostBolt;
    counts?: PostCounts;
    user: PostAuthor;
    poll?: PostPoll | null;
    assets: PostAsset[];
}
