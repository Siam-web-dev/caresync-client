import { API_BASE_URL } from "./constants";
import { getAuthToken, clearAuthTokenCache } from "./auth-client";

export class ApiError extends Error {
  constructor(message, status, errors = [], data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

function buildUrl(endpoint, params) {
  const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${API_BASE_URL}${normalized}`);

  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiRequest(
  endpoint,
  { method = "GET", body, params, token, auth = false, headers = {}, cache = "no-store" } = {}
) {
  const url = buildUrl(endpoint, params);
  const requestHeaders = { ...headers };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let bearer = token;
  if (!bearer && auth && typeof window !== "undefined") {
    bearer = await getAuthToken();
  }

  if (bearer) {
    requestHeaders.Authorization = `Bearer ${bearer}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      credentials: "include",
      cache,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the CareSync server. Please check that the backend is running and NEXT_PUBLIC_API_URL is configured correctly.",
      0
    );
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (response.status === 401 && typeof window !== "undefined") {
    clearAuthTokenCache();
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors || [],
      payload?.data || null
    );
  }

  return payload;
}

export const apiClient = {
  get: (endpoint, options) => apiRequest(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) =>
    apiRequest(endpoint, { ...options, method: "POST", body }),
  patch: (endpoint, body, options) =>
    apiRequest(endpoint, { ...options, method: "PATCH", body }),
  put: (endpoint, body, options) =>
    apiRequest(endpoint, { ...options, method: "PUT", body }),
  delete: (endpoint, options) =>
    apiRequest(endpoint, { ...options, method: "DELETE" }),
};
