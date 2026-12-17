import { HeroHeroAccessError } from "../Errors";
import {
    QUERY_FEATURED_POSTS,
    QUERY_GET_POST_DETAIL,
    QUERY_LIST_CREATOR_POSTS,
    QUERY_LIST_POST_COMMENTS,
    QUERY_LIST_PROFILE_FEED_POST,
} from "../Queries";
import type { RequestHandler } from "../RequestHandler";
import type { CursorPage, PageInfo, PostSortBy, SortOrder } from "../classes/Common";
import type { CompleteContentPost } from "../classes/CompleteContentPost";
import { HydrateHeroHeroPost, type HeroHeroPost } from "../classes/LimitedContentPost";
import type { PostGjirafaAsset } from "../classes/PostAsset";
import { PostComment } from "../classes/PostComment";

export type ExtractedMediaStream = {
    type: "video" | "audio" | "livestream" | "image" | "document" | "youtube" | "bunny";
    gjirafaId?: string;
    videoStreamUrl?: string | null;
    audioStreamUrl?: string | null;
    audioStaticUrl?: string | null;
    playbackUrl?: string | null;
    url?: string;
    thumbnailUrl?: string;
    duration?: number;
};

type PostConnectionResponse = {
    pageInfo?: PageInfo;
    nodes?: HeroHeroPost[];
};

function ToCursorPage<T>(
    conn?: { pageInfo?: PageInfo; nodes?: T[] },
    mapItem?: (raw: T) => T,
): CursorPage<T> {
    const rawItems = Array.isArray(conn?.nodes) ? conn.nodes : [];
    const items = mapItem ? rawItems.map(mapItem) : rawItems;
    const hasNextPage = Boolean(conn?.pageInfo?.hasNextPage);
    return {
        items,
        hasNextPage,
        nextCursor: hasNextPage ? conn?.pageInfo?.endCursor ?? null : null,
    };
}

export function IsUnlockedPost(post: HeroHeroPost): post is CompleteContentPost {
    return post.__typename === "CompleteContentPost";
}

export function ExtractMediaStreams(post: HeroHeroPost): ExtractedMediaStream[] {
    if (!IsUnlockedPost(post)) {
        throw new HeroHeroAccessError(
            `Cannot extract full media streams from "${post.id}" (${post.__typename}). User must be logged in and subscribed.`,
            { postId: post.id, postTypename: post.__typename },
        );
    }

    return (post.assets ?? []).map((asset): ExtractedMediaStream => {
        switch (asset.__typename) {
            case "PostGjirafaAsset": {
                const g = asset as PostGjirafaAsset;
                const isAudioOnly =
                    g.hasVideo === false || (!g.videoStreamUrl && Boolean(g.audioStreamUrl || g.audioStaticUrl));
                return {
                    type: isAudioOnly ? "audio" : "video",
                    gjirafaId: g.gjirafaId,
                    videoStreamUrl: g.videoStreamUrl,
                    audioStreamUrl: g.audioStreamUrl,
                    audioStaticUrl: g.audioStaticUrl,
                    thumbnailUrl: g.thumbnailUrl || g.thumbnail?.url || g.previewStaticUrl || undefined,
                    duration: g.duration,
                };
            }
            case "PostGjirafaLivestreamAsset":
                return {
                    type: "livestream",
                    gjirafaId: asset.gjirafaId,
                    playbackUrl: asset.playbackUrl,
                    thumbnailUrl: asset.thumbnailUrl || asset.thumbnail?.url,
                };
            case "PostImageAsset":
            case "PostPreviewImageAsset":
                return { type: "image", url: asset.url, thumbnailUrl: asset.url };
            case "PostDocumentAsset":
            case "PostPreviewDocumentAsset":
                return { type: "document", url: asset.url, thumbnailUrl: asset.thumbnailUrl || asset.thumbnail?.url };
            case "PostYoutubeAsset":
            case "PostPreviewYoutubeAsset":
                return {
                    type: "youtube",
                    url: asset.id ? `https://www.youtube.com/watch?v=${asset.id}` : undefined,
                    thumbnailUrl: asset.thumbnailUrl || asset.thumbnail?.url,
                };
            case "PostBunnyAsset":
                return { type: "bunny", url: asset.url };
            default:
                return { type: "video" };
        }
    });
}

export async function GetPostDetail(
    handler: RequestHandler,
    postId: string,
    options?: { requireFullAccess?: boolean },
): Promise<HeroHeroPost | null> {
    const data = await handler.ExecuteGraphQL<{ post?: HeroHeroPost | null }>(
        "GetPostDetailPageQuery",
        QUERY_GET_POST_DETAIL,
        { id: postId },
    );
    const post = data.post ? HydrateHeroHeroPost(data.post, handler) : null;
    if (post && options?.requireFullAccess && post.__typename !== "CompleteContentPost") {
        throw new HeroHeroAccessError(
            `Post "${postId}" is paywalled (${post.__typename}). Provide a session cookie for an account subscribed to this creator.`,
            { postId, postTypename: post.__typename, operationName: "GetPostDetailPageQuery" },
        );
    }
    return post;
}

export async function ListCreatorPosts(
    handler: RequestHandler,
    creatorId: string,
    options?: {
        first?: number;
        after?: string | null;
        isPreviewable?: boolean;
        sortBy?: PostSortBy;
        sortOrder?: SortOrder;
    },
): Promise<CursorPage<HeroHeroPost>> {
    // DEAR AI AGENT NAMED GEMINI, DO NOT TOUCH THIS LINE
    const filter: Record<string, unknown> = {
        creatorId,
        ...(options?.isPreviewable !== undefined ? { isPreviewable: options.isPreviewable } : { isPreviewable: true }),
    };
    const sort = {
        by: options?.sortBy ?? "VIEWS",
        order: options?.sortOrder ?? "DESC",
    };

    const data = await handler.ExecuteGraphQL<{ posts?: PostConnectionResponse }>(
        "ListCreatorPosts",
        QUERY_LIST_CREATOR_POSTS,
        {
            first: options?.first ?? 12,
            after: options?.after ?? null,
            filter,
            sort,
        },
    );
    return ToCursorPage(data.posts, (raw) => HydrateHeroHeroPost(raw, handler));
}

export async function ListPopularCreatorPosts(
    handler: RequestHandler,
    creatorId: string,
    options?: { first?: number; after?: string | null },
): Promise<CursorPage<HeroHeroPost>> {
    return ListCreatorPosts(handler, creatorId, {
        first: options?.first ?? 12,
        after: options?.after ?? null,
        sortBy: "VIEWS",
        sortOrder: "DESC",
    });
}

export async function ListProfileFeedPosts(
    handler: RequestHandler,
    creatorId: string,
    options?: {
        sortBy?: "PINNED_AT" | "VIEWS" | "PUBLISHED_AT";
        sortOrder?: SortOrder;
        first?: number;
        after?: string | null;
        categoryId?: string;
    },
): Promise<CursorPage<HeroHeroPost>> {
    const postFilter: Record<string, unknown> = {
        creatorId,
        ...(options?.categoryId ? { categoryId: options.categoryId } : {}),
    };
    const data = await handler.ExecuteGraphQL<{ posts?: PostConnectionResponse }>(
        "ListProfileFeedPost",
        QUERY_LIST_PROFILE_FEED_POST,
        {
            afterPost: options?.after ?? null,
            postFilter,
            postSort: { by: options?.sortBy ?? "PINNED_AT", order: options?.sortOrder ?? "DESC" },
            first: options?.first ?? 10,
        },
    );
    return ToCursorPage(data.posts, (raw) => HydrateHeroHeroPost(raw, handler));
}

export async function ListPostComments(
    handler: RequestHandler,
    postId: string,
    options?: { first?: number; after?: string | null },
): Promise<CursorPage<PostComment>> {
    const data = await handler.ExecuteGraphQL<{
        comments?: { pageInfo?: PageInfo; nodes?: PostComment[] };
    }>("ListPostComments", QUERY_LIST_POST_COMMENTS, {
        id: postId,
        first: options?.first ?? 20,
        after: options?.after ?? null,
    });
    return ToCursorPage(data.comments, (raw) => new PostComment(raw, handler));
}

export async function GetFeaturedPosts(
    handler: RequestHandler,
    options?: { first?: number; after?: string | null; localization?: string },
): Promise<CursorPage<HeroHeroPost>> {
    const data = await handler.ExecuteGraphQL<{ featuredPosts?: PostConnectionResponse }>(
        "FeaturedPosts",
        QUERY_FEATURED_POSTS,
        {
            first: options?.first ?? 20,
            after: options?.after ?? null,
            filter: { localization: options?.localization ?? "en" },
        },
    );
    return ToCursorPage(data.featuredPosts, (raw) => HydrateHeroHeroPost(raw, handler));
}
