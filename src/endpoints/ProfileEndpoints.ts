import { HeroHeroAuthError } from "../Errors";
import { QUERY_GET_PROFILE, QUERY_GET_VIEWER } from "../Queries";
import type { RequestHandler } from "../RequestHandler";
import type { Creator } from "../classes/Creator";

export async function GetViewer(handler: RequestHandler): Promise<Creator> {
    const data = await handler.ExecuteGraphQL<{ viewer?: Creator | null }>(
        "GetViewer",
        QUERY_GET_VIEWER,
        {},
        { requiresAuth: true },
    );
    if (!data.viewer) {
        throw new HeroHeroAuthError("Session cookie is invalid or expired; viewer is null.", {
            statusCode: 401,
            operationName: "GetViewer",
        });
    }
    return data.viewer;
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
            const viewer = await GetViewer(handler);
            if (viewer.id === creatorId) {
                isOwnProfile = Boolean(options?.isOwnProfile);
                isModerator = Boolean(options?.isModerator && viewer.isModerator);
            }
        } catch {
            // Fall back to false/false when viewer identity or moderator status cannot be confirmed
        }
    }

    const data = await handler.ExecuteGraphQL<{ user?: Creator | null }>(
        "GetProfile",
        QUERY_GET_PROFILE,
        {
            userId: creatorId,
            isModerator,
            isOwnProfile,
        },
        { requiresAuth: false },
    );
    return data.user ?? null;
}
