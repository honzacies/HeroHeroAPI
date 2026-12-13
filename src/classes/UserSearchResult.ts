import type { ImageAsset } from "./Common";

export interface UserSearchResult {
    id: string;
    name: string;
    path: string;
    bio: string;
    verified: boolean;
    avatarVariant: string;
    image?: ImageAsset | null;
    isDeleted: boolean;
}
