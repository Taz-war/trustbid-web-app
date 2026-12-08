import { apiErrorSchema, type ApiErrorPayload } from "./schemas/common";

export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors?: Record<string, string[]>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.fieldErrors = payload.fieldErrors;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(path: string, params?: RequestOptions["params"]): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const base = API_BASE_URL ? `${API_BASE_URL.replace(/\/$/, "")}${normalizedPath}` : normalizedPath;

  if (!params) return base;
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, params, headers, ...rest } = options;

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const res = await fetch(buildUrl(path, params), {
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    ...rest,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      const isHtml = text.trimStart().startsWith("<");
      json = {
        code: `HTTP_${res.status}`,
        message: isHtml
          ? `Server returned ${res.status} (${res.statusText || "Error"}). Check that the API server is running.`
          : text,
      };
    }
  }

  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(json);
    const payload: ApiErrorPayload = parsed.success
      ? parsed.data
      : { code: `HTTP_${res.status}`, message: res.statusText || "Request failed" };
    throw new ApiError(res.status, payload);
  }

  return json as T;
}

export const apiClient = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    apiRequest<T>(path, { method: "GET", params }),
  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "PATCH", body }),
  put: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) =>
    apiRequest<T>(path, { method: "DELETE" }),
};
