export interface QualityOption {
  label: string;
  resolution: string;
  width: number;
  height: number;
  url?: string;
  isOriginal?: boolean;
}

export interface ImageAssetData {
  url: string;
  sourceUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  fileFormat: string;
  fileSizeApprox: string;
  qualities: QualityOption[];
}

export interface MetaDiagnosticInfo {
  timestamp: string;
  stage: string;
  target: string;
  targetType: 'Personal Profile' | 'Facebook Page' | 'Unknown';
  endpoint: string;
  httpStatus?: number;
  category: 'MISSING_AUTHORIZATION' | 'INSUFFICIENT_PERMISSIONS' | 'UNSUPPORTED_USER_COVER' | 'RATE_LIMITED' | 'LOGIN_WALL_302' | 'SUCCESS' | 'NETWORK_ERROR';
  errorCode?: number;
  errorSubcode?: number;
  errorType?: string;
  errorMessage?: string;
  technicalDetails: string;
  requiredConfiguration: string;
  officialApiSupported: boolean;
}

export interface PageResultData {
  pageId?: string;
  pageName: string;
  username: string;
  canonicalUrl: string;
  verified?: boolean;
  about?: string;
  profilePicture: ImageAssetData;
  coverPhoto: ImageAssetData | null;
  coverPhotoUnavailableReason?: string;
  coverPhotoDiagnostic?: MetaDiagnosticInfo;
  fetchedAt: string;
  source: 'meta_api' | 'public_graph' | 'public_web' | 'verified_cache';
  isSilhouette?: boolean;
  isRealImageAvailable?: boolean;
  isPersonalProfile?: boolean;
  restrictionReason?: string;
}

export interface SystemConfig {
  hasMetaToken: boolean;
  systemMode: 'meta_graph_api' | 'public_retrieval_engine';
  profilePictureEngine?: string;
  coverPhotoEngine?: string;
  supportedProtocols: string[];
  maxResolution: string;
}
