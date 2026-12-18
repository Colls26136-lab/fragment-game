const apiOrigin = (import.meta.env.VITE_API_ORIGIN ?? "").replace(/\/$/, "");
const DEFAULT_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  if (!navigator.onLine) {
    throw new ApiError("NETWORK_OFFLINE", "NETWORK_OFFLINE");
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(apiOrigin + path, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      if (response.ok) throw new ApiError("INVALID_RESPONSE", "INVALID_RESPONSE", response.status);
    }

    if (!response.ok) {
      throw new ApiError(
        data?.code ?? (response.status >= 500 ? "SERVICE_UNAVAILABLE" : "REQUEST_FAILED"),
        data?.code ?? "REQUEST_FAILED",
        response.status,
      );
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("NETWORK_TIMEOUT", "NETWORK_TIMEOUT");
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError("NETWORK_ERROR", "NETWORK_ERROR");
  } finally {
    window.clearTimeout(timeout);
  }
}
