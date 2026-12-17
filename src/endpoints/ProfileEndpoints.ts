import { HeroHeroAuthError } from "../Errors";
import {
    QUERY_ACTIVE_SESSION_USER,
    QUERY_CONNECTED_COMMUNITY,
    QUERY_CREATOR_FOLLOW,
    QUERY_GET_PROFILE,
    QUERY_GET_USER_DETAILS,
    QUERY_GET_VIEWER_SUBSCRIPTION,
    QUERY_LIST_THREAD,
} from "../Queries";
import type { RequestHandler } from "../RequestHandler";
import type { CursorPage, PageInfo, PostSortBy, SortOrder } from "../classes/Common";
import {
    CommunityInfo,
    CreatorFollowResult,
    ThreadPost,
    ViewerSubscription,
} from "../classes/Community";
import { Creator, UserDetails } from "../classes/Creator";

export async function ActiveSessionUser(handler: RequestHandler): Promise<Creator> {
    const data = await handler.ExecuteGraphQL<{ viewer?: Partial<Creator> | null }>(
        "ActiveSessionUser",
        QUERY_ACTIVE_SESSION_USER,
        {},
        { requiresAuth: true },
    );
    if (!data.viewer) {
        throw new HeroHeroAuthError("Session cookie is invalid or expired; viewer is null.", {
            statusCode: 401,
            operationName: "ActiveSessionUser",
        });
    }
    return new Creator(data.viewer, handler);
}

export async function GetUserDetails(
    handler: RequestHandler,
    userId: string,
): Promise<UserDetails | null> {
    const data = await handler.ExecuteGraphQL<{ user?: Partial<UserDetails> | null }>(
        "GetUserDetails",
        QUERY_GET_USER_DETAILS,
        { id: userId },
        { requiresAuth: false },
    );
    return data.user ? new UserDetails(data.user, handler) : null;
}

export async function GetProfile(
    handler: RequestHandler,
    creatorId: string,
    options?: { isModerator?: boolean; isOwnProfile?: boolean },
): Promise<Creator | null> {
    let isModerator = false;
    let isOwnProfile = false;

    if ((options?.isModerator || options?.isOwnProfile) && handler.HasCookies()) {
        try {
            const viewer = await ActiveSessionUser(handler);
            if (viewer.id === creatorId) {
                isOwnProfile = Boolean(options?.isOwnProfile);
                isModerator = Boolean(
                    options?.isModerator && (viewer.isModerator || viewer.role === "MODERATOR"),
                );
            }
        } catch {
            // Fall back to false/false when viewer identity or moderator status cannot be confirmed
        }
    }

    const data = await handler.ExecuteGraphQL<{ user?: Partial<Creator> | null }>(
        "GetProfile",
        QUERY_GET_PROFILE,
        {
            userId: creatorId,
            isModerator,
            isOwnProfile,
        },
        { requiresAuth: false },
    );
    return data.user ? new Creator(data.user, handler) : null;
}

export async function CreatorFollow(
    handler: RequestHandler,
    creatorId: string,
): Promise<CreatorFollowResult> {
    const data = await handler.ExecuteGraphQL<{ creatorFollow?: Partial<CreatorFollowResult> | null }>(
        "CreatorFollow",
        QUERY_CREATOR_FOLLOW,
        { creatorId },
        { requiresAuth: true },
    );
    return new CreatorFollowResult({ success: Boolean(data.creatorFollow?.success) });
}

export async function GetViewerSubscription(
    handler: RequestHandler,
    creatorId: string,
): Promise<ViewerSubscription | null> {
    const data = await handler.ExecuteGraphQL<{ viewerSubscription?: Partial<ViewerSubscription> | null }>(
        "GetViewerSubscription",
        QUERY_GET_VIEWER_SUBSCRIPTION,
        { creatorId },
        { requiresAuth: true },
    );
    return data.viewerSubscription ? new ViewerSubscription(data.viewerSubscription, handler) : null;
}

export async function ConnectedCommunity(
    handler: RequestHandler,
    ownerId: string,
): Promise<CommunityInfo | null> {
    const data = await handler.ExecuteGraphQL<{ communities?: { nodes?: Partial<CommunityInfo>[] } }>(
        "ConnectedCommunity",
        QUERY_CONNECTED_COMMUNITY,
        {
            filter: {
                ownerId,
                type: "CONNECTED",
            },
        },
        { requiresAuth: false },
    );
    const node = data.communities?.nodes?.[0];
    return node ? new CommunityInfo(node, handler) : null;
}

export async function ListThread(
    handler: RequestHandler,
    communityId: string,
    options?: {
        after?: string | null;
        sortBy?: PostSortBy;
        sortOrder?: SortOrder;
    },
): Promise<CursorPage<ThreadPost>> {
    const data = await handler.ExecuteGraphQL<{
        posts?: { pageInfo?: PageInfo; nodes?: Partial<ThreadPost>[] };
    }>(
        "ListThread",
        QUERY_LIST_THREAD,
        {
            communityId,
            after: options?.after ?? null,
            sort: {
                by: options?.sortBy ?? "PINNED_AT",
                order: options?.sortOrder ?? "DESC",
            },
        },
        { requiresAuth: false },
    );
    const pageInfo = data.posts?.pageInfo;
    const nodes = Array.isArray(data.posts?.nodes) ? data.posts.nodes : [];
    return {
        items: nodes.map((node) => new ThreadPost(node, handler)),
        nextCursor: pageInfo?.hasNextPage ? (pageInfo.endCursor ?? null) : null,
        hasNextPage: Boolean(pageInfo?.hasNextPage),
    };
}
