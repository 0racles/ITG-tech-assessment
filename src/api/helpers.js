/**
 * A utility function to make a network api call.
 * Uses native fetch rather than an external HTTP client to keep dependencies minimal
 * and rely on standard browser APIs.
 *
 * @param {string} apiUrl
 * @return {Promise<Object>}
 */
export async function request(apiUrl) {
  if (!apiUrl || typeof apiUrl !== 'string') {
    throw new Error('Invalid API URL');
  }

  const response = await fetch(apiUrl);

  // fetch only rejects on network errors, so check response.ok to surface HTTP failures (404/500)
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}
