const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const { once } = require('node:events');
const { geocodeAddress } = require('./geocoding');
const { createApp } = require('./index');

test('missing geocoding key fails without a provider request', async () => {
  await assert.rejects(geocodeAddress('Graz Hauptplatz', {}, () => assert.fail('Unexpected provider request')),
    { status: 503 });
});

test('invalid address fails before a provider request', async () => {
  for (const address of ['', 'x', 'x'.repeat(301), {}]) {
    await assert.rejects(geocodeAddress(address, {}, () => assert.fail('Unexpected provider request')),
      { status: 400 });
  }
});

test('provider key stays server-side and only coordinates are returned', async () => {
  const key = randomBytes(24).toString('hex');
  const result = await geocodeAddress('Graz Hauptplatz', { OPENCAGE_API_KEY: key }, async (url) => {
    assert.equal(url.origin, 'https://api.opencagedata.com');
    assert.equal(url.searchParams.get('key'), key);
    assert.equal(url.searchParams.get('q'), 'Graz Hauptplatz');
    return { ok: true, json: async () => ({ results: [{ geometry: { lat: 47.07, lng: 15.44 } }], secret: key }) };
  });
  assert.deepEqual(result, { results: [{ geometry: { lat: 47.07, lng: 15.44 } }] });
  assert.ok(!JSON.stringify(result).includes(key));
});

test('provider failures do not expose provider details or key', async () => {
  await assert.rejects(geocodeAddress('Graz Hauptplatz', { OPENCAGE_API_KEY: randomBytes(24).toString('hex') },
    async () => { throw new Error('private provider details'); }),
  { status: 502, message: 'Address search is temporarily unavailable.' });
});

test('geocoding HTTP endpoint fails closed without server configuration', async () => {
  const previous = process.env.OPENCAGE_API_KEY;
  delete process.env.OPENCAGE_API_KEY;
  const server = createApp({ query() { assert.fail('No database access expected'); } }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/geocode?address=Graz`);
    assert.equal(response.status, 503);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previous === undefined) delete process.env.OPENCAGE_API_KEY;
    else process.env.OPENCAGE_API_KEY = previous;
  }
});
