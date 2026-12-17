import { RequestHandler } from "./RequestHandler";
import type { CookieInput, HeroHeroClientOptions } from "./classes/Common";
import { GetCategoryCreators, SearchEvents, SearchPosts, SearchUsers } from "./endpoints/DiscoveryEndpoints";
import {
    ExtractMediaStreams,
    GetFeaturedPosts,
    GetPostDetail,
    IsUnlockedPost,
    ListCreatorPosts,
    ListPopularCreatorPosts,
    ListPostComments,
    ListProfileFeedPosts,
    type ExtractedMediaStream,
} from "./endpoints/PostEndpoints";
import {
    ActiveSessionUser,
    ConnectedCommunity,
    CreatorFollow,
    GetProfile,
    GetUserDetails,
    GetViewerSubscription,
    ListThread,
} from "./endpoints/ProfileEndpoints";

export type { ExtractedMediaStream };

export class HeroHeroClient {
    readonly Request: RequestHandler;

    constructor(options: HeroHeroClientOptions = {}) {
        this.Request = new RequestHandler(options);
    }

    SetCookies(cookies: CookieInput): void {
        this.Request.SetCookies(cookies);
    }

    ClearCookies(): void {
        this.Request.ClearCookies();
    }

    HasCookies(): boolean {
        return this.Request.HasCookies();
    }

    SetHeader(name: string, value: string): void {
        this.Request.SetHeader(name, value);
    }

    SetHeaders(headers: Record<string, string>): void {
        this.Request.SetHeaders(headers);
    }

    ResetHeaders(): void {
        this.Request.ResetHeaders();
    }

    GetHeaders(): Record<string, string> {
        return this.Request.GetHeaders();
    }

    ActiveSessionUser() {
        return ActiveSessionUser(this.Request);
    }

    GetUserDetails(userId: string) {
        return GetUserDetails(this.Request, userId);
    }

    GetProfile(creatorId: string, options?: Parameters<typeof GetProfile>[2]) {
        return GetProfile(this.Request, creatorId, options);
    }

    CreatorFollow(creatorId: string) {
        return CreatorFollow(this.Request, creatorId);
    }

    GetViewerSubscription(creatorId: string) {
        return GetViewerSubscription(this.Request, creatorId);
    }

    ConnectedCommunity(ownerId: string) {
        return ConnectedCommunity(this.Request, ownerId);
    }

    ListThread(communityId: string, options?: Parameters<typeof ListThread>[2]) {
        return ListThread(this.Request, communityId, options);
    }

    GetPostDetail(postId: string, options?: Parameters<typeof GetPostDetail>[2]) {
        return GetPostDetail(this.Request, postId, options);
    }

    ListCreatorPosts(creatorId: string, options?: Parameters<typeof ListCreatorPosts>[2]) {
        return ListCreatorPosts(this.Request, creatorId, options);
    }

    ListPopularCreatorPosts(creatorId: string, options?: Parameters<typeof ListPopularCreatorPosts>[2]) {
        return ListPopularCreatorPosts(this.Request, creatorId, options);
    }

    ListProfileFeedPosts(creatorId: string, options?: Parameters<typeof ListProfileFeedPosts>[2]) {
        return ListProfileFeedPosts(this.Request, creatorId, options);
    }

    ListPostComments(postId: string, options?: Parameters<typeof ListPostComments>[2]) {
        return ListPostComments(this.Request, postId, options);
    }

    GetFeaturedPosts(options?: Parameters<typeof GetFeaturedPosts>[1]) {
        return GetFeaturedPosts(this.Request, options);
    }

    GetCategoryCreators(categoryId: string, options?: Parameters<typeof GetCategoryCreators>[2]) {
        return GetCategoryCreators(this.Request, categoryId, options);
    }

    SearchUsers(query: string, first?: number) {
        return SearchUsers(this.Request, query, first);
    }

    SearchPosts(query: string, first?: number) {
        return SearchPosts(this.Request, query, first);
    }

    SearchEvents(query: string, options?: Parameters<typeof SearchEvents>[2]) {
        return SearchEvents(this.Request, query, options);
    }

    static IsUnlockedPost = IsUnlockedPost;
    static ExtractMediaStreams = ExtractMediaStreams;
}
