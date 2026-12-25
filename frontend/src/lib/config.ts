/** Vite proxies /api to FastAPI in development; in production they share one host. */
export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? "/api"
