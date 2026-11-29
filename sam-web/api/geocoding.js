function failure(message, status) {
  return Object.assign(new Error(message), { status });
}

async function geocodeAddress(address, env = process.env, request = global.fetch) {
  if (typeof address !== 'string' || address.trim().length < 3 || address.length > 300) {
    throw failure('Provide an address between 3 and 300 characters.', 400);
  }
  const key = env.OPENCAGE_API_KEY;
  if (!key || !key.trim()) {
    throw failure('Address search is not configured on this server.', 503);
  }
  const url = new URL('https://api.opencagedata.com/geocode/v1/json');
  url.search = new URLSearchParams({ q: address.trim(), key, limit: '1', no_annotations: '1' });
  let response;
  try {
    response = await request(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Provider request failed');
    const data = await response.json();
    const point = data.results && data.results[0] && data.results[0].geometry;
    if (!point) throw failure('No matching address found.', 404);
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)
      || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) {
      throw new Error('Invalid provider coordinates');
    }
    // Return only coordinates, never the provider URL, key, or raw response.
    return { results: [{ geometry: { lat: point.lat, lng: point.lng } }] };
  } catch (error) {
    if (error.status === 404) throw error;
    throw failure('Address search is temporarily unavailable.', 502);
  }
}

module.exports = { geocodeAddress };
