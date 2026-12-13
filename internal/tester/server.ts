import { join } from "node:path";
import {
    DEFAULT_HEROHERO_HEADERS,
    HeroHeroClient,
    HeroHeroError,
} from "../../src";

type TraceEntry = {
    url: string;
    method: string;
    operationName?: string;
    variables?: unknown;
    requestHeaders: Record<string, string>;
    status: number;
    durationMs: number;
    hasErrors?: boolean;
};

type InvokePayload = {
    method: string;
    args?: unknown[];
    cookies?: string;
    headers?: Record<string, string>;
};

const PORT = Number(process.env.TESTER_PORT || 4173);
const HTML_PATH = join(import.meta.dir, "index.html");

async function InvokeMethod(payload: InvokePayload) {
    const traces: TraceEntry[] = [];

    const tracedFetch: typeof fetch = async (input, init) => {
        const startedAt = performance.now();
        const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        const reqHeaders = { ...((init?.headers as Record<string, string>) ?? {}) };
        if (reqHeaders.Cookie) {
            reqHeaders.Cookie = `${reqHeaders.Cookie.slice(0, 24)}… (${reqHeaders.Cookie.length} chars)`;
        }

        let operationName: string | undefined;
        let variables: unknown;
        if (typeof init?.body === "string") {
            try {
                const parsed = JSON.parse(init.body) as { operationName?: string; variables?: unknown };
                operationName = parsed.operationName;
                variables = parsed.variables;
            } catch {
                // ignore non-JSON body
            }
        }

        const response = await fetch(input, init);
        const durationMs = Math.round(performance.now() - startedAt);
        traces.push({
            url,
            method: init?.method ?? "GET",
            operationName,
            variables,
            requestHeaders: reqHeaders,
            status: response.status,
            durationMs,
        });
        return response;
    };

    const client = new HeroHeroClient({
        cookies: payload.cookies?.trim() || undefined,
        headers: payload.headers,
        fetchFn: tracedFetch,
    });

    const args = Array.isArray(payload.args) ? payload.args : [];
    const startedAt = performance.now();

    try {
        let result: unknown;
        switch (payload.method) {
            case "ActiveSessionUser":
                result = await client.ActiveSessionUser();
                break;
            case "GetUserDetails":
                result = await client.GetUserDetails(String(args[0] ?? ""));
                break;
            case "GetProfile":
                result = await client.GetProfile(String(args[0] ?? ""), args[1] as never);
                break;
            case "GetPostDetail":
                result = await client.GetPostDetail(String(args[0] ?? ""), args[1] as never);
                break;
            case "ListCreatorPosts":
                result = await client.ListCreatorPosts(String(args[0] ?? ""), args[1] as never);
                break;
            case "ListPopularCreatorPosts":
                result = await client.ListPopularCreatorPosts(String(args[0] ?? ""), args[1] as never);
                break;
            case "ListProfileFeedPosts":
                result = await client.ListProfileFeedPosts(String(args[0] ?? ""), args[1] as never);
                break;
            case "ListPostComments":
                result = await client.ListPostComments(String(args[0] ?? ""), args[1] as never);
                break;
            case "GetFeaturedPosts":
                result = await client.GetFeaturedPosts(args[0] as never);
                break;
            case "GetCategoryCreators":
                result = await client.GetCategoryCreators(String(args[0] ?? ""), args[1] as never);
                break;
            case "SearchUsers":
                result = await client.SearchUsers(String(args[0] ?? ""), args[1] as number | undefined);
                break;
            case "SearchPosts":
                result = await client.SearchPosts(String(args[0] ?? ""), args[1] as number | undefined);
                break;
            case "SearchEvents":
                result = await client.SearchEvents(String(args[0] ?? ""), args[1] as never);
                break;
            case "GetHeaders":
                result = client.GetHeaders();
                break;
            default:
                return {
                    ok: false,
                    durationMs: Math.round(performance.now() - startedAt),
                    result: null,
                    error: {
                        name: "UnknownMethodError",
                        message: `Unsupported method "${payload.method}".`,
                    },
                    traces,
                };
        }

        return {
            ok: true,
            durationMs: Math.round(performance.now() - startedAt),
            result,
            error: null,
            traces,
        };
    } catch (err) {
        const errorInfo =
            err instanceof HeroHeroError
                ? {
                      name: err.name,
                      message: err.message,
                      statusCode: err.statusCode,
                      operationName: err.operationName,
                      graphQLErrors: err.graphQLErrors,
                  }
                : err instanceof Error
                  ? { name: err.name, message: err.message }
                  : { name: "Error", message: String(err) };

        return {
            ok: false,
            durationMs: Math.round(performance.now() - startedAt),
            result: null,
            error: errorInfo,
            traces,
        };
    }
}

const server = Bun.serve({
    port: PORT,
    hostname: "127.0.0.1",
    async fetch(req) {
        const url = new URL(req.url);

        if (req.method === "GET" && url.pathname === "/") {
            const html = await Bun.file(HTML_PATH).text();
            return new Response(html, {
                headers: { "Content-Type": "text/html; charset=utf-8" },
            });
        }

        if (req.method === "GET" && url.pathname === "/api/defaults") {
            return Response.json({ headers: DEFAULT_HEROHERO_HEADERS });
        }

        if (req.method === "POST" && url.pathname === "/api/invoke") {
            try {
                const payload = (await req.json()) as InvokePayload;
                const outcome = await InvokeMethod(payload);
                return Response.json(outcome);
            } catch (err) {
                return Response.json(
                    {
                        ok: false,
                        durationMs: 0,
                        result: null,
                        error: { name: "BadRequest", message: err instanceof Error ? err.message : String(err) },
                        traces: [],
                    },
                    { status: 400 },
                );
            }
        }

        return new Response("Not Found", { status: 404 });
    },
});

console.log(`HeroHeroAPI Internal Tester running at http://127.0.0.1:${server.port}`);
