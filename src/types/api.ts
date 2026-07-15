export interface ApiMeta {
  requestId?: string;
  timestamp: string;
  version: string;
}

export interface ApiSuccess<TData> {
  data: TData;
  meta: ApiMeta;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Readonly<Record<string, unknown>>;
  };
  meta: ApiMeta;
}
