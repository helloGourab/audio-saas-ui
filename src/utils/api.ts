// frontend/src/utils/api.ts

export const getApiBaseUrl = (): string => {
  const savedUrl = localStorage.getItem("API_BASE_URL");
  const rawUrl =
    savedUrl || "https://subturriculated-unpublicly-shari.ngrok-free.dev";
  const trimmed = rawUrl.replace(/\/+$/, "");
  if (trimmed.endsWith("/api/v1")) {
    return trimmed;
  }
  if (trimmed.endsWith("/api")) {
    return `${trimmed}/v1`;
  }
  return `${trimmed}/api/v1`;
};

export const setApiBaseUrl = (url: string) => {
  localStorage.setItem("API_BASE_URL", url);
};
