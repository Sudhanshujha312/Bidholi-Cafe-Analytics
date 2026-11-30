export const API_BASE_URL: string =
  (import.meta.env?.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'https://ai-cafe-project.onrender.com';

export const API_TIMEOUT_MS = 12000;
