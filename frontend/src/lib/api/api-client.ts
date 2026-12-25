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

/** Sends a request and returns the answer once it has started to arrive. */
async function send(
  method: "GET" | "POST" | "DELETE",
  path: string,
  { body, signal }: RequestOptions = {}
): Promise<Response> {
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
  return response
}

async function request<T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  options?: RequestOptions
): Promise<T> {
  const response = await send(method, path, options)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** Reads an answer that arrives as one JSON object per line. */
async function* lines<T>(path: string, options?: RequestOptions): AsyncGenerator<T> {
  const response = await send("GET", path, options)
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const parts = (rest + value).split("\n")
      rest = parts.pop() ?? ""
      for (const part of parts) if (part) yield JSON.parse(part) as T
    }
  } finally {
    void reader.cancel().catch(() => {})
  }
}

/** Waits between tries. The free server sleeps when nobody plays and takes up to a minute to wake. */
const RETRY_DELAYS_MS = [2000, 4000, 8000, 12000, 16000]

/** Loading a page is safe to repeat, so it is tried again while the server can't be reached. */
async function get<T>(path: string, options: RequestOptions = {}): Promise<T> {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await request<T>("GET", path, options)
    } catch (error) {
      const unreachable = error instanceof ApiError && error.status === SERVER_UNREACHABLE_STATUS
      if (!unreachable) throw error
    }
    await new Promise((resolve) => setTimeout(resolve, delay))
    options.signal?.throwIfAborted()
  }
  return request<T>("GET", path, options)
}

export const api = {
  get,
  lines,
  post: <T>(path: string, options?: RequestOptions) => request<T>("POST", path, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
}
