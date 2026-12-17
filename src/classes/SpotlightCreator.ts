import type { RequestHandler } from "../RequestHandler";
import { GetProfile } from "../endpoints/ProfileEndpoints";
import { HeroHeroEntity } from "./BaseEntity";
import type { ImageAsset } from "./Common";

export class SpotlightCreator extends HeroHeroEntity {
    id!: string;
    name!: string;
    path!: string;
    bio?: string;
    verified!: boolean;
    avatarVariant?: string;
    profileType?: string;
    image?: ImageAsset | null;
    hasCountsHidden?: boolean;
    counts?: {
        posts?: number;
        followers?: number;
        supporters?: number;
    };

    constructor(data: Partial<SpotlightCreator>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetAvatarUrl(): string | null {
        return this.image?.url ?? null;
    }

    GetProfile(options?: { isModerator?: boolean; isOwnProfile?: boolean }) {
        return GetProfile(this.RequireHandler(), this.id, options);
    }
}
