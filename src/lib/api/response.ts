import { API_VERSION } from "@/constants/app";
import type { ApiError, ApiSuccess } from "@/types/api";

function createMeta() {
  return {
    timestamp: new Date().toISOString(),
    version: API_VERSION,
  } as const;
}

export function apiSuccess<TData>(data: TData, init?: ResponseInit) {
  const body: ApiSuccess<TData> = {
    data,
    meta: createMeta(),
  };

  return Response.json(body, init);
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: Readonly<Record<string, unknown>>,
) {
  const body: ApiError = {
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
    meta: createMeta(),
  };

  return Response.json(body, { status });
}
