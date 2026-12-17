import type { RequestHandler } from "../RequestHandler";
import { HeroHeroEntity } from "./BaseEntity";
import type { ImageAsset } from "./Common";

export class IRLEvent extends HeroHeroEntity {
    id!: string;
    slug!: string;
    name!: string;
    startAt!: string;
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

    constructor(data: Partial<IRLEvent>, handler?: RequestHandler) {
        super();
        Object.assign(this, data);
        this.AttachHandler(handler);
    }

    GetStartDate(): Date | null {
        const date = new Date(this.startAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    GetEndDate(): Date | null {
        if (!this.endAt) return null;
        const date = new Date(this.endAt);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    GetCoverUrl(): string | null {
        return this.coverImage?.url ?? null;
    }
}
