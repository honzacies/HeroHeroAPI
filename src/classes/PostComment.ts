import type { ImageAsset } from "./Common";

export interface PostComment {
    id: string;
    text: string;
    publishedAt: string;
    counts?: { replies: number } | null;
    user: {
        id: string;
        name: string;
        verified?: boolean;
        image?: ImageAsset | null;
    } | null;
}
