// frontend/src/utils/api.ts

export const getApiBaseUrl = (): string => {
  const rawUrl = import.meta.env.VITE_API_BASE_URL;
  if (!rawUrl) {
    throw new Error("VITE_API_BASE_URL is not set");
  }
  const trimmed = rawUrl.replace(/\/+$/, "");
  if (trimmed.endsWith("/api/v1")) {
    return trimmed;
  }
  if (trimmed.endsWith("/api")) {
    return `${trimmed}/v1`;
  }
  return `${trimmed}/api/v1`;
};
