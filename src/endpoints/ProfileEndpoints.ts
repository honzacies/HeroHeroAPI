import { HeroHeroAuthError } from "../Errors";
import { QUERY_ACTIVE_SESSION_USER, QUERY_GET_PROFILE, QUERY_GET_USER_DETAILS } from "../Queries";
import type { RequestHandler } from "../RequestHandler";
import type { Creator, UserDetails } from "../classes/Creator";

export async function ActiveSessionUser(handler: RequestHandler): Promise<Creator> {
    const data = await handler.ExecuteGraphQL<{ viewer?: Creator | null }>(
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
    return data.viewer;
}

export async function GetUserDetails(
    handler: RequestHandler,
    userId: string,
): Promise<UserDetails | null> {
    const data = await handler.ExecuteGraphQL<{ user?: UserDetails | null }>(
        "GetUserDetails",
        QUERY_GET_USER_DETAILS,
        { id: userId },
        { requiresAuth: false },
    );
    return data.user ?? null;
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
