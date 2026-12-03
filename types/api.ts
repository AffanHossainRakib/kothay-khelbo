// The shared API contract (see AGENTS.md): every backend reply has one of these shapes.

export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
};

export type ApiFieldError = {
  path: string;
  message: string;
};

export type ApiSuccess<T> = {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: ApiMeta;
};

export type ApiError = {
  success: false;
  statusCode: number;
  message: string;
  errors: ApiFieldError[];
};
