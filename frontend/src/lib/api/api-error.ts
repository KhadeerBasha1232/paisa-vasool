/** Status used when the request never reached the server. */
export const SERVER_UNREACHABLE_STATUS = 0

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}
