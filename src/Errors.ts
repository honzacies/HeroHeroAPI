export type GraphQLErrorItem = {
    message: string;
    extensions?: Record<string, unknown>;
    path?: Array<string | number>;
};

export class HeroHeroError extends Error {
    readonly statusCode?: number;
    readonly operationName?: string;
    readonly graphQLErrors?: GraphQLErrorItem[];

    constructor(
        message: string,
        options?: {
            statusCode?: number;
            operationName?: string;
            graphQLErrors?: GraphQLErrorItem[];
            cause?: unknown;
        },
    ) {
        super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
        this.name = "HeroHeroError";
        this.statusCode = options?.statusCode;
        this.operationName = options?.operationName;
        this.graphQLErrors = options?.graphQLErrors;
    }
}

export class HeroHeroAuthError extends HeroHeroError {
    constructor(
        message = "This HeroHero API operation requires valid login credentials (session cookie).",
        options?: {
            statusCode?: number;
            operationName?: string;
            graphQLErrors?: GraphQLErrorItem[];
        },
    ) {
        super(message, options);
        this.name = "HeroHeroAuthError";
    }
}

export class HeroHeroAccessError extends HeroHeroError {
    readonly postId?: string;
    readonly postTypename?: string;

    constructor(
        message: string,
        options?: {
            postId?: string;
            postTypename?: string;
            operationName?: string;
        },
    ) {
        super(message, { operationName: options?.operationName, statusCode: 403 });
        this.name = "HeroHeroAccessError";
        this.postId = options?.postId;
        this.postTypename = options?.postTypename;
    }
}

export class HeroHeroNetworkError extends HeroHeroError {
    constructor(
        message: string,
        options?: {
            statusCode?: number;
            operationName?: string;
            cause?: unknown;
        },
    ) {
        super(message, options);
        this.name = "HeroHeroNetworkError";
    }
}
