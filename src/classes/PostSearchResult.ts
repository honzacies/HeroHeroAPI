import type { RequestHandler } from "../RequestHandler";
import { GetPostDetail } from "../endpoints/PostEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { PostAsset } from "./PostAsset";

export class PostSearchResult extends HeroHeroEntity {
    __typename!: string;
    id!: string;
    title?: string;
    text?: string;
    isAgeRestricted?: boolean;
    user!: {
        id: string;
        name: string;
        path: string;
    };
    assets?: PostAsset[];
    poll?: { id: string } | null;

    constructor(data: Partial<PostSearchResult>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetDetail(options?: { requireFullAccess?: boolean }) {
        return GetPostDetail(this.RequireHandler(), this.id, options);
    }
}
