import type { ImageAsset } from "./Common";

export interface SpotlightCreator {
    id: string;
    name: string;
    path: string;
    bio?: string;
    verified: boolean;
    avatarVariant?: string;
    profileType?: string;
    image?: ImageAsset | null;
    hasCountsHidden?: boolean;
    counts?: {
        posts?: number;
        followers?: number;
        supporters?: number;
    };
}
