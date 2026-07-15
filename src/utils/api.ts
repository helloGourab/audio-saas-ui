// frontend/src/utils/api.ts

export const getApiBaseUrl = (): string => {
  const savedUrl = localStorage.getItem("API_BASE_URL");
  if (savedUrl) return savedUrl;
  return "https://subturriculated-unpublicly-shari.ngrok-free.dev";
};

export const setApiBaseUrl = (url: string) => {
  localStorage.setItem("API_BASE_URL", url);
};
