const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const { once } = require('node:events');
const { databaseConfig } = require('./database');
const { createApp } = require('./index');

const configured = () => ({
  SAM_DB_HOST: '127.0.0.1', SAM_DB_USER: 'unit-test',
  SAM_DB_PASSWORD: randomBytes(24).toString('hex'), SAM_DB_NAME: 'unit-test',
});

test('missing database configuration fails before any connection is created', () => {
  assert.throws(() => databaseConfig({}), /Missing required server configuration/);
  for (const name of Object.keys(configured())) {
    const env = configured();
    delete env[name];
    assert.throws(() => databaseConfig(env), new RegExp(name));
  }
});

test('database values come only from server environment', () => {
  const env = configured();
  const actual = databaseConfig(env);
  assert.equal(actual.host, env.SAM_DB_HOST);
  assert.equal(actual.user, env.SAM_DB_USER);
  assert.equal(actual.password, env.SAM_DB_PASSWORD);
  assert.equal(actual.database, env.SAM_DB_NAME);
  assert.equal(actual.port, 3306);
});

test('invalid database ports are rejected', () => {
  for (const port of ['0', '65536', '1.5', 'invalid']) {
    assert.throws(() => databaseConfig({ ...configured(), SAM_DB_PORT: port }), /SAM_DB_PORT/);
  }
});

test('legacy subscription updates fail closed without querying the database', async () => {
  const database = { query() { assert.fail('Disabled payments must never query the database'); } };
  const server = createApp(database).listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/updateabo/`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ abo: 'PREMIUM', email: 'someone@example.invalid' }),
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).code, 'PAYMENTS_DISABLED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
