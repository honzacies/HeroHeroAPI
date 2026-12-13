import type { PostAsset } from "./PostAsset";

export interface PostSearchResult {
    __typename: string;
    id: string;
    title?: string;
    text?: string;
    isAgeRestricted?: boolean;
    user: {
        id: string;
        name: string;
        path: string;
    };
    assets?: PostAsset[];
    poll?: { id: string } | null;
}
