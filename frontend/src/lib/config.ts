/** /api is passed on to FastAPI by Vite in development and by vercel.json in production. */
export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? "/api"
