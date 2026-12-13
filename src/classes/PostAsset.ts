import type { ImageAsset } from "./Common";

export interface PostGjirafaAsset {
    __typename: "PostGjirafaAsset";
    gjirafaId?: string;
    thumbnailUrl?: string;
    thumbnailBlurhash?: string | null;
    thumbnail?: ImageAsset | null;
    hasVideo?: boolean;
    isDuplicateAudio?: boolean;
    audioStaticUrl?: string | null;
    audioStreamUrl?: string | null;
    videoStreamUrl?: string | null;
    previewAnimatedUrl?: string | null;
    previewStripUrl?: string | null;
    previewStaticUrl?: string | null;
    duration?: number;
    width?: number;
    height?: number;
    keyId?: string;
    status?: string;
    timestamp?: string;
    isLivestreamRecording?: boolean;
    progressTillReadiness?: number | null;
    progressTillCompleteness?: number | null;
}

export interface PostGjirafaLivestreamAsset {
    __typename: "PostGjirafaLivestreamAsset";
    gjirafaId?: string;
    playbackUrl?: string | null;
    thumbnailUrl?: string;
    thumbnail?: ImageAsset | null;
}

export interface PostImageAsset {
    __typename: "PostImageAsset" | "PostPreviewImageAsset";
    url: string;
    width?: number;
    height?: number;
    isInlined?: boolean;
}

export interface PostDocumentAsset {
    __typename: "PostDocumentAsset" | "PostPreviewDocumentAsset";
    url?: string;
    name?: string;
    previewDocumentType?: string;
    thumbnailUrl?: string;
    thumbnail?: ImageAsset | null;
}

export interface PostYoutubeAsset {
    __typename: "PostYoutubeAsset" | "PostPreviewYoutubeAsset";
    id?: string;
    thumbnailUrl?: string;
    thumbnail?: ImageAsset | null;
}

export interface PostBunnyAsset {
    __typename: "PostBunnyAsset";
    url?: string;
}

export interface PostPreviewGjirafaAsset {
    __typename: "PostPreviewGjirafaAsset";
    previewAnimatedUrl?: string;
    previewStaticUrl?: string;
    duration?: number;
    previewGjirafaAssetType?: string;
    width?: number;
    height?: number;
    thumbnailUrl?: string;
    thumbnailBlurhash?: string | null;
    isDuplicateAudio?: boolean;
    thumbnail?: ImageAsset | null;
}

export interface PostPreviewGjirafaLiveAsset {
    __typename: "PostPreviewGjirafaLiveAsset";
    thumbnailUrl?: string;
    thumbnail?: ImageAsset | null;
}

export type PostAsset =
    | PostGjirafaAsset
    | PostGjirafaLivestreamAsset
    | PostImageAsset
    | PostDocumentAsset
    | PostYoutubeAsset
    | PostBunnyAsset
    | PostPreviewGjirafaAsset
    | PostPreviewGjirafaLiveAsset;
