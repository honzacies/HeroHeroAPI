import {
    QUERY_CATEGORY_CREATORS,
    QUERY_SEARCH_EVENTS,
    QUERY_SEARCH_POSTS,
    QUERY_SEARCH_USERS,
} from "../Queries";
import type { RequestHandler } from "../RequestHandler";
import { IRLEvent } from "../classes/IRLEvent";
import { PostSearchResult } from "../classes/PostSearchResult";
import { SpotlightCreator } from "../classes/SpotlightCreator";
import { UserSearchResult } from "../classes/UserSearchResult";

export async function GetCategoryCreators(
    handler: RequestHandler,
    categoryId: string,
    options?: { first?: number; localization?: string },
): Promise<SpotlightCreator[]> {
    const data = await handler.ExecuteGraphQL<{ users?: { nodes?: Partial<SpotlightCreator>[] } }>(
        "CategoryCreators",
        QUERY_CATEGORY_CREATORS,
        {
            first: options?.first ?? 12,
            filter: {
                creatorCategoryId: categoryId,
                localization: options?.localization ?? "en",
            },
            sort: { by: "SUBSCRIBERS", order: "DESC" },
        },
    );
    return Array.isArray(data.users?.nodes)
        ? data.users.nodes.map((node) => new SpotlightCreator(node, handler))
        : [];
}

export async function SearchUsers(
    handler: RequestHandler,
    query: string,
    first = 20,
): Promise<UserSearchResult[]> {
    const data = await handler.ExecuteGraphQL<{ users?: { nodes?: Partial<UserSearchResult>[] } }>(
        "SearchUsers",
        QUERY_SEARCH_USERS,
        { query, first },
    );
    return Array.isArray(data.users?.nodes)
        ? data.users.nodes.map((node) => new UserSearchResult(node, handler))
        : [];
}

export async function SearchPosts(
    handler: RequestHandler,
    query: string,
    first = 20,
): Promise<PostSearchResult[]> {
    const data = await handler.ExecuteGraphQL<{ posts?: { nodes?: Partial<PostSearchResult>[] } }>(
        "SearchPosts",
        QUERY_SEARCH_POSTS,
        { query, first },
    );
    return Array.isArray(data.posts?.nodes)
        ? data.posts.nodes.map((node) => new PostSearchResult(node, handler))
        : [];
}

export async function SearchEvents(
    handler: RequestHandler,
    query: string,
    options?: { endsAfter?: string; first?: number },
): Promise<IRLEvent[]> {
    const data = await handler.ExecuteGraphQL<{ events?: { nodes?: Partial<IRLEvent>[] } }>(
        "SearchEvents",
        QUERY_SEARCH_EVENTS,
        {
            query,
            endsAfter: options?.endsAfter ?? new Date().toISOString(),
            first: options?.first ?? 20,
        },
    );
    return Array.isArray(data.events?.nodes)
        ? data.events.nodes.map((node) => new IRLEvent(node, handler))
        : [];
}
