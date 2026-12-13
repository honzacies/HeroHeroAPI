import {
    HeroHeroAuthError,
    HeroHeroError,
    HeroHeroNetworkError,
    type GraphQLErrorItem,
} from "./Errors";
import { DEFAULT_HEROHERO_HEADERS, HEROHERO_GRAPHQL_URL } from "./Queries";
import type { CookieInput, HeroHeroClientOptions } from "./classes/Common";

const AUTH_ERROR_PATTERNS = [
    /unauthenticated/i,
    /unauthorized/i,
    /not logged in/i,
    /login required/i,
    /authentication required/i,
    /invalid session/i,
    /forbidden/i,
];

function FormatCookieHeader(cookies?: CookieInput): string {
    if (!cookies) return "";
    if (typeof cookies === "string") return cookies.trim();
    return Object.entries(cookies)
        .filter(([k, v]) => k.trim() && v !== undefined && v !== null)
        .map(([k, v]) => `${k.trim()}=${String(v).trim()}`)
        .join("; ");
}

function IsAuthGraphQLError(errors: GraphQLErrorItem[]): boolean {
    return errors.some((err) => {
        const code = String(err.extensions?.code ?? "");
        return (
            code === "UNAUTHENTICATED" ||
            code === "FORBIDDEN" ||
            AUTH_ERROR_PATTERNS.some((re) => re.test(err.message))
        );
    });
}

export class RequestHandler {
    private readonly endpoint: string;
    private baseHeaders: Record<string, string>;
    private readonly timeoutMs: number;
    private readonly fetchFn: typeof fetch;
    private cookieHeader: string;

    constructor(options: HeroHeroClientOptions = {}) {
        this.endpoint = (options.endpoint || HEROHERO_GRAPHQL_URL).trim();
        this.timeoutMs = options.timeoutMs ?? 20_000;
        this.fetchFn = options.fetchFn ?? fetch;
        this.cookieHeader = FormatCookieHeader(options.cookies);
        this.baseHeaders = {
            ...DEFAULT_HEROHERO_HEADERS,
            ...(options.deviceId ? { "X-Device-Id": options.deviceId } : {}),
            ...(options.userAgent ? { "User-Agent": options.userAgent } : {}),
            ...(options.headers ?? {}),
        };
    }

    SetCookies(cookies: CookieInput): void {
        this.cookieHeader = FormatCookieHeader(cookies);
    }

    ClearCookies(): void {
        this.cookieHeader = "";
    }

    HasCookies(): boolean {
        return this.cookieHeader.length > 0;
    }

    SetHeader(name: string, value: string): void {
        this.baseHeaders[name] = value;
    }

    SetHeaders(headers: Record<string, string>): void {
        this.baseHeaders = { ...this.baseHeaders, ...headers };
    }

    ResetHeaders(): void {
        this.baseHeaders = { ...DEFAULT_HEROHERO_HEADERS };
    }

    GetHeaders(): Record<string, string> {
        return { ...this.baseHeaders };
    }

    async ExecuteGraphQL<TData, TVariables extends Record<string, unknown> = Record<string, unknown>>(
        operationName: string,
        query: string,
        variables: TVariables,
        options?: { requiresAuth?: boolean },
    ): Promise<TData> {
        if (options?.requiresAuth && !this.HasCookies()) {
            throw new HeroHeroAuthError(
                `Operation "${operationName}" requires a valid HeroHero session cookie.`,
                { operationName },
            );
        }

        const headers: Record<string, string> = { ...this.baseHeaders };
        if (this.cookieHeader) {
            headers.Cookie = this.cookieHeader;
        }

        let response: Response;
        try {
            response = await this.fetchFn(this.endpoint, {
                method: "POST",
                headers,
                body: JSON.stringify({ operationName, query, variables }),
                signal: AbortSignal.timeout(this.timeoutMs),
            });
        } catch (err) {
            throw new HeroHeroNetworkError(
                `Network failure during "${operationName}": ${err instanceof Error ? err.message : String(err)}`,
                { operationName, cause: err },
            );
        }

        if (response.status === 401 || response.status === 403) {
            throw new HeroHeroAuthError(
                `HeroHero API rejected "${operationName}" (${response.status}). Valid login credentials are required.`,
                { statusCode: response.status, operationName },
            );
        }

        if (!response.ok) {
            throw new HeroHeroNetworkError(
                `HeroHero API "${operationName}" returned HTTP ${response.status}.`,
                { statusCode: response.status, operationName },
            );
        }

        const json = (await response.json()) as {
            data?: TData;
            errors?: GraphQLErrorItem[];
        };

        if (Array.isArray(json.errors) && json.errors.length > 0) {
            if (IsAuthGraphQLError(json.errors)) {
                throw new HeroHeroAuthError(
                    json.errors[0]?.message || `Authentication required for "${operationName}".`,
                    { statusCode: 401, operationName, graphQLErrors: json.errors },
                );
            }
            throw new HeroHeroError(
                json.errors[0]?.message || `GraphQL error in "${operationName}".`,
                { operationName, graphQLErrors: json.errors },
            );
        }

        if (json.data === undefined) {
            throw new HeroHeroError(`Empty GraphQL data returned for "${operationName}".`, { operationName });
        }

        return json.data;
    }
}
