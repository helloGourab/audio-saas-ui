export const authenticatedFetch = async (
  getAccessTokenSilently: () => Promise<string>,
  url: string,
  options: RequestInit = {},
) => {
  const token = await getAccessTokenSilently();

  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${token}`,
    "ngrok-skip-browser-warning": "true",
  };

  return fetch(url, {
    ...options,
    headers,
  });
};
