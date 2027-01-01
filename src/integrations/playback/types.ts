export type PlaybackProviderId = "html5";
export type PlaybackRightsStatus = "public-domain" | "authorized";

export interface PlaybackRights {
  status: PlaybackRightsStatus;
  evidenceUrl: string;
  reviewedAt: string;
  licenseUrl?: string;
  attributionText?: string;
  territories?: string[];
}

export interface PlaybackSource {
  id: string;
  movieId: number;
  providerId: PlaybackProviderId;
  mediaUrl: string;
  mimeType: string;
  label: string;
  rights: PlaybackRights;
}

export interface PlaybackProvider {
  id: PlaybackProviderId;
  label: string;
  supports(source: PlaybackSource): boolean;
}

export type PlaybackSourceValidationCode =
  | "INVALID_SOURCE"
  | "UNSUPPORTED_PROTOCOL"
  | "HOST_NOT_ALLOWED"
  | "RIGHTS_NOT_VERIFIED"
  | "UNSUPPORTED_PROVIDER";

export interface PlaybackSourceValidation {
  valid: boolean;
  code?: PlaybackSourceValidationCode;
  message?: string;
}
