import type { ImageAsset } from "./Common";

export interface IRLEvent {
    id: string;
    slug: string;
    name: string;
    startAt: string;
    endAt?: string;
    description?: string;
    host?: {
        id?: string;
        name?: string;
        path: string;
        verified?: boolean;
        image?: ImageAsset | null;
    };
    coverImage?: ImageAsset | null;
    location?: {
        text: string;
        coordinates?: { lat: number; lng: number };
    } | null;
}
