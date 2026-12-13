import { describe, expect, test } from "bun:test";
import {
    HeroHeroAccessError,
    HeroHeroAuthError,
    HeroHeroClient,
    type CompleteContentPost,
    type LimitedContentPost,
} from "../src";

describe("HeroHeroClient", () => {
    test("throws HeroHeroAuthError immediately when calling auth-required route without cookies", async () => {
        const client = new HeroHeroClient();
        await expect(client.ActiveSessionUser()).rejects.toThrow(HeroHeroAuthError);
    });

    test("serializes Cookie header and parses GetProfile response", async () => {
        let capturedCookie = "";
        let capturedOp = "";
        const client = new HeroHeroClient({
            cookies: { session: "abc123", csrf: "xyz" },
            fetchFn: (async (_url, init) => {
                const headers = init?.headers as Record<string, string>;
                capturedCookie = headers.Cookie ?? "";
                const body = JSON.parse(String(init?.body)) as { operationName: string };
                capturedOp = body.operationName;
                return new Response(
                    JSON.stringify({
                        data: {
                            user: {
                                id: "u1",
                                name: "Test Creator",
                                path: "testcreator",
                                subscribable: true,
                                hasBlockedMe: false,
                                bio: "Hello",
                                profileType: "PUBLIC",
                                verified: true,
                            },
                        },
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } },
                );
            }) as typeof fetch,
        });

        const creator = await client.GetProfile("u1");
        expect(capturedOp).toBe("GetProfile");
        expect(capturedCookie).toBe("session=abc123; csrf=xyz");
        expect(creator?.name).toBe("Test Creator");
    });

    test("throws HeroHeroAuthError on 401 or GraphQL UNAUTHENTICATED", async () => {
        const client401 = new HeroHeroClient({
            fetchFn: (async () => new Response("Unauthorized", { status: 401 })) as typeof fetch,
        });
        await expect(client401.GetProfile("u1")).rejects.toThrow(HeroHeroAuthError);

        const clientGql = new HeroHeroClient({
            fetchFn: (async () =>
                new Response(
                    JSON.stringify({
                        errors: [{ message: "Not logged in", extensions: { code: "UNAUTHENTICATED" } }],
                    }),
                    { status: 200 },
                )) as typeof fetch,
        });
        await expect(clientGql.GetProfile("u1")).rejects.toThrow(HeroHeroAuthError);
    });

    test("throws HeroHeroAccessError when requireFullAccess is set on LimitedContentPost", async () => {
        const lockedPost: LimitedContentPost = {
            __typename: "LimitedContentPost",
            id: "p1",
            publishedAt: "2026-01-01T00:00:00Z",
            user: { id: "u1", name: "Creator", path: "creator", verified: true },
        };
        const client = new HeroHeroClient({
            fetchFn: (async () =>
                new Response(JSON.stringify({ data: { post: lockedPost } }), { status: 200 })) as typeof fetch,
        });

        await expect(client.GetPostDetail("p1", { requireFullAccess: true })).rejects.toThrow(
            HeroHeroAccessError,
        );
        expect(() => HeroHeroClient.ExtractMediaStreams(lockedPost)).toThrow(HeroHeroAccessError);
    });

    test("ExtractMediaStreams returns video/audio streams from CompleteContentPost", () => {
        const unlocked: CompleteContentPost = {
            __typename: "CompleteContentPost",
            id: "p2",
            publishedAt: "2026-01-01T00:00:00Z",
            user: { id: "u1", name: "Creator", path: "creator", verified: true },
            assets: [
                {
                    __typename: "PostGjirafaAsset",
                    gjirafaId: "g123",
                    hasVideo: true,
                    videoStreamUrl: "https://cdn.example.com/master.m3u8",
                    thumbnailUrl: "https://cdn.example.com/thumb.jpg",
                    duration: 120,
                },
            ],
        };
        const streams = HeroHeroClient.ExtractMediaStreams(unlocked);
        expect(streams).toHaveLength(1);
        expect(streams[0]?.type).toBe("video");
        expect(streams[0]?.videoStreamUrl).toBe("https://cdn.example.com/master.m3u8");
    });

    test("allows rewriting and resetting default headers via HeroHeroClient", async () => {
        let sentHeaders: Record<string, string> = {};
        const client = new HeroHeroClient({
            fetchFn: (async (_url, init) => {
                sentHeaders = (init?.headers as Record<string, string>) ?? {};
                return new Response(JSON.stringify({ data: { user: null } }), { status: 200 });
            }) as typeof fetch,
        });

        client.SetHeader("X-Device-Id", "custom-device-123");
        client.SetHeaders({ "x-graphql-client-version": "7.0.0", "X-Custom": "hello" });
        await client.GetProfile("u1");

        expect(sentHeaders["X-Device-Id"]).toBe("custom-device-123");
        expect(sentHeaders["x-graphql-client-version"]).toBe("7.0.0");
        expect(sentHeaders["X-Custom"]).toBe("hello");

        client.ResetHeaders();
        expect(client.GetHeaders()["X-Custom"]).toBeUndefined();
        expect(client.GetHeaders()["X-Device-Id"]).toBe("72857gxgQvUXdnsOB-vMr");
    });

    test("GetProfile falls back isModerator and isOwnProfile to false without auth", async () => {
        let sentVars: Record<string, unknown> = {};
        const client = new HeroHeroClient({
            fetchFn: (async (_url, init) => {
                const body = JSON.parse(String(init?.body)) as {
                    operationName: string;
                    variables: Record<string, unknown>;
                };
                sentVars = body.variables;
                return new Response(JSON.stringify({ data: { user: null } }), { status: 200 });
            }) as typeof fetch,
        });

        await client.GetProfile("u1", { isModerator: true, isOwnProfile: true });
        expect(sentVars).toEqual({ userId: "u1", isModerator: false, isOwnProfile: false });
    });

    test("GetProfile guards isModerator and isOwnProfile against viewer id and moderator status", async () => {
        const calls: Array<{ op: string; vars: Record<string, unknown> }> = [];
        let viewerPayload: Record<string, unknown> = { id: "other-user", name: "Other" };

        const client = new HeroHeroClient({
            cookies: { session: "abc" },
            fetchFn: (async (_url, init) => {
                const body = JSON.parse(String(init?.body)) as {
                    operationName: string;
                    variables: Record<string, unknown>;
                };
                calls.push({ op: body.operationName, vars: body.variables });
                if (body.operationName === "ActiveSessionUser") {
                    return new Response(JSON.stringify({ data: { viewer: viewerPayload } }), { status: 200 });
                }
                return new Response(JSON.stringify({ data: { user: null } }), { status: 200 });
            }) as typeof fetch,
        });

        // Creator ID does not match logged-in user -> false / false
        await client.GetProfile("u1", { isModerator: true, isOwnProfile: true });
        expect(calls.at(-1)).toEqual({
            op: "GetProfile",
            vars: { userId: "u1", isModerator: false, isOwnProfile: false },
        });

        // Creator ID matches, but viewer has no moderator confirmation -> isOwnProfile: true, isModerator: false
        viewerPayload = { id: "u1", name: "Self" };
        await client.GetProfile("u1", { isModerator: true, isOwnProfile: true });
        expect(calls.at(-1)).toEqual({
            op: "GetProfile",
            vars: { userId: "u1", isModerator: false, isOwnProfile: true },
        });

        // Creator ID matches and viewer confirms isModerator -> true / true
        viewerPayload = { id: "u1", name: "Self", isModerator: true };
        await client.GetProfile("u1", { isModerator: true, isOwnProfile: true });
        expect(calls.at(-1)).toEqual({
            op: "GetProfile",
            vars: { userId: "u1", isModerator: true, isOwnProfile: true },
        });
    });

    test("ListCreatorPosts always includes sort defaulting to VIEWS DESC", async () => {
        let sentVars: Record<string, unknown> = {};
        const client = new HeroHeroClient({
            fetchFn: (async (_url, init) => {
                const body = JSON.parse(String(init?.body)) as { variables: Record<string, unknown> };
                sentVars = body.variables;
                return new Response(
                    JSON.stringify({ data: { posts: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [] } } }),
                    { status: 200 },
                );
            }) as typeof fetch,
        });

        await client.ListCreatorPosts("u1");
        expect(sentVars.sort).toEqual({ by: "VIEWS", order: "DESC" });
    });
});
