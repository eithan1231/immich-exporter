import { getConfigOption } from "./config.js";

export const getImmichUrl = (path: string) => {
  let host = getConfigOption("IMMICH_HOST");

  if (!host.startsWith("https://") && !host.startsWith("http://")) {
    host = `http://${host}`;
  }

  if (host.endsWith("/")) {
    host = host.substring(0, host.length - 1);
  }

  return `${host}${path}`;
};

export const getImmichHeaders = () => {
  return {
    "x-api-key": getConfigOption("IMMICH_KEY"),
  };
};

const FETCH_TIMEOUT_MS = 10000;

const immichGet = async <T>(path: string): Promise<T> => {
  const response = await fetch(getImmichUrl(path), {
    headers: { ...getImmichHeaders() },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`GET ${path} failed with status ${response.status}`);
  }

  return await response.json();
};

export interface ImmichServerStatistics {
  photos: number;
  videos: number;
  usage: number;
  usageByUser: Array<{
    userId: string;
    userName: string;
    quotaSizeInBytes: number;
    photos: number;
    videos: number;
    usage: number;
  }>;
}

export const getImmichServerStatistics =
  async (): Promise<ImmichServerStatistics> => {
    return await immichGet<ImmichServerStatistics>("/api/server/statistics");
  };

export interface ImmichServerStorage {
  diskUsagePercentage: number;

  diskAvailable: string;
  diskAvailableRaw: number;

  diskSize: string;
  diskSizeRaw: number;

  diskUse: string;
  diskUseRaw: number;
}

export const getImmichServerStorage =
  async (): Promise<ImmichServerStorage> => {
    return await immichGet<ImmichServerStorage>("/api/server/storage");
  };

export interface ImmichServerVersion {
  major: number;
  minor: number;
  patch: number;
}

export const getImmichServerVersion =
  async (): Promise<ImmichServerVersion> => {
    return await immichGet<ImmichServerVersion>("/api/server/version");
  };

export type ImmichServerVersionHistory = Array<{
  createdAt: string;
  id: string;
  version: string;
}>;

export const getImmichServerVersionHistory =
  async (): Promise<ImmichServerVersionHistory> => {
    return await immichGet<ImmichServerVersionHistory>("/api/server/version-history");
  };
