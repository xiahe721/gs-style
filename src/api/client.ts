/**
 * 共享请求入口，保持与 GearSense 的 api/client.ts 相同的职责：
 * - 统一拼接 VITE_API_URL
 * - 注入令牌
 * - 序列化 JSON
 * - 把非 2xx 响应转换成带状态码的错误
 *
 * 模板中没有业务请求，页面接入后端时统一从这里调用，避免在多个位置分别调用 fetch。
 */
const API_BASE = import.meta.env.VITE_API_URL ?? "";

let tokenProvider: () => string | null = () => null;

/** 认证模块加载后注入读取令牌的方法。 */
export function setTokenProvider(provider: () => string | null) {
  tokenProvider = provider;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | object | null;
};

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const token = tokenProvider();
  const isJsonBody =
    options.body !== undefined &&
    options.body !== null &&
    typeof options.body === "object" &&
    !(options.body instanceof FormData) &&
    !(options.body instanceof Blob) &&
    !(options.body instanceof ArrayBuffer);

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: isJsonBody
      ? JSON.stringify(options.body)
      : (options.body as BodyInit | null | undefined),
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const payload = (await response.json()) as { detail?: string };
      detail = payload.detail ?? detail;
    } catch {
      // 响应无法解析为 JSON 时保留状态文本。
    }
    throw new ApiError(
      response.status,
      detail || `请求失败（${response.status}）`,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
