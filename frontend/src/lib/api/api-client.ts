import { ApiError, SERVER_UNREACHABLE_STATUS } from "@/lib/api/api-error"
import { API_BASE_URL } from "@/lib/config"

export interface RequestOptions {
  body?: unknown
  signal?: AbortSignal
}

function unreachableError() {
  return new ApiError(
    "Can't reach the server. Check your connection and try again.",
    SERVER_UNREACHABLE_STATUS
  )
}

function isAbort(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError"
}

async function readErrorMessage(response: Response): Promise<string> {
  const data: unknown = await response.json().catch(() => null)
  if (data && typeof data === "object" && "detail" in data) {
    if (typeof data.detail === "string") return data.detail
  }
  return `Request failed (${response.status}).`
}

async function request<T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  { body, signal }: RequestOptions = {}
): Promise<T> {
  // The browser sets the content type for FormData (audio uploads) itself
  const isFormData = body instanceof FormData
  const headers: Record<string, string> = { Accept: "application/json" }
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json"
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: isFormData || body === undefined ? body : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (isAbort(error)) throw error
    throw unreachableError()
  }

  if ([502, 503, 504].includes(response.status)) throw unreachableError()
  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>("GET", path, options),
  post: <T>(path: string, options?: RequestOptions) =>
    request<T>("POST", path, options),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>("DELETE", path, options),
}
