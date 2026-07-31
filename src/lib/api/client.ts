const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

export class ApiError extends Error {
  status: number;
  code?: string;
  field?: string;

  constructor(
    message: string,
    status: number,
    options?: { code?: string; field?: string }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.field = options?.field;
  }
}

type RequestOptions = Omit<RequestInit, "body" | "method"> & {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
};

function buildUrl(
  base: string,
  path: string,
  params?: RequestOptions["params"]
) {
  const url = path.startsWith("http")
    ? new URL(path)
    : new URL(
        `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
        typeof window === "undefined" ? "http://localhost" : window.location.origin
      );

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  if (path.startsWith("http")) return url.toString();
  return `${url.pathname}${url.search}`;
}

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  private async request<T>(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { body, params, headers, ...rest } = options;
    const url = buildUrl(this.baseUrl, path, params);

    const res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await res.json().catch(() => null) : await res.text();

    if (!res.ok) {
      const message =
        (payload &&
          typeof payload === "object" &&
          "message" in payload &&
          typeof (payload as { message: unknown }).message === "string" &&
          (payload as { message: string }).message) ||
        res.statusText ||
        "Request failed";

      throw new ApiError(message, res.status, {
        code:
          payload &&
          typeof payload === "object" &&
          "code" in payload &&
          typeof (payload as { code: unknown }).code === "string"
            ? (payload as { code: string }).code
            : undefined,
        field:
          payload &&
          typeof payload === "object" &&
          "field" in payload &&
          typeof (payload as { field: unknown }).field === "string"
            ? (payload as { field: string }).field
            : undefined,
      });
    }

    return payload as T;
  }

  get<T>(path: string, options?: RequestOptions) {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>("POST", path, { ...options, body });
  }

  put<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>("PUT", path, { ...options, body });
  }

  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  delete<T>(path: string, options?: RequestOptions) {
    return this.request<T>("DELETE", path, options);
  }
}

export const api = new ApiClient(API_BASE);
